import {
    Card,
    Form,
    Select,
    Input,
    Divider,
    Table,
    Checkbox,
    Button,
    Spin,
    Descriptions, 
    DatePicker,
    Row,
    Col,
    Typography,
    Space,
    Avatar,
    Tag,
    Statistic,
    Alert,
    Progress,
    Tooltip,
    Badge
} from "antd";
import React, {useEffect, useMemo, useState} from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import EmployeeSelectorModal from "../../components/EmployeeSelectorModal.jsx";
import debounce from "../../utils/debounce.js";
import dayjs from "dayjs";
import {
    UserOutlined,
    DollarOutlined,
    CalendarOutlined,
    PlusOutlined,
    MinusOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    ExclamationCircleOutlined,
    TrophyOutlined,
    BankOutlined,
    EditOutlined,
    SaveOutlined,
    ReloadOutlined
} from "@ant-design/icons";
const { Option } = Select;
const { Title, Text } = Typography;

const PayrollFormPage = () => {
    const { id } = useParams();
    const [form] = Form.useForm();
    const [employees, setEmployees] = useState([]);
    const [allowances, setAllowances] = useState([]);
    const [selectedAllowanceIds, setSelectedAllowanceIds] = useState([]);
    const [employeeName, setEmployeeName] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [payroll, setPayroll] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        fetchEmployees();
        fetchAllowances();
        if (id) {
            fetchPayrollById(id);
        }
    }, [id]);

    const fetchEmployees = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api/employees");
            setEmployees(res.data || []);
        } catch {
            toast.error("Không thể tải danh sách nhân viên");
        }
    };

    const fetchAllowances = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api/allowances");
            setAllowances((res.data || []).map(a => ({
                id: String(a.id),
                name: a.name,
                amount: a.amount
            })));
        } catch {
            toast.error("Không thể tải danh sách trợ cấp");
        }
    };

    const fetchPayrollById = async (payrollId) => {
        try {
            setLoading(true);
            const res = await axios.get(`http://localhost:8080/api/payrolls/${payrollId}`);
            setPayroll(res.data);

            form.setFieldsValue({
                employeeId: res.data.employee?.id,
                period: res.data.period ? dayjs(res.data.period, "YYYY-MM") : null,
            });
            setEmployeeName(res.data.employee?.name || "");
            setSelectedAllowanceIds(
                Array.isArray(res.data.allowances)
                    ? res.data.allowances.map(a => String(a.id)).filter(Boolean)
                    : []
            );
        } catch (err) {
            const msg = err?.response?.data?.message || "Không thể tải bảng lương";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handlePreview = async (allowanceIds = selectedAllowanceIds) => {
        try {
            const { employeeId, period } = await form.validateFields();
            setPreviewLoading(true);

            const ids = Array.isArray(allowanceIds) ? allowanceIds.map(String) : [];

            const res = await axios.post(
                "http://localhost:8080/api/payrolls/preview",
                ids,
                { params: { employeeId, period: period.format("YYYY-MM") } }
            );
            setPayroll(res.data);
        } catch (err) {
            console.error("Preview error", err);
            toast.error(err.response?.data?.message || "Không thể xem trước bảng lương");
        } finally {
            setPreviewLoading(false);
        }
    };

    const handleSelectEmployee = (id, name) => {
        form.setFieldsValue({ employeeId: id });
        setEmployeeName(name);
        setIsModalOpen(false);

        const period = form.getFieldValue('period');
        if (period) {
            handlePreview();
        }
    };

    const debouncedPreview = useMemo(
        () => debounce(handlePreview, 500),
        [form, selectedAllowanceIds]
    );

    const handleSave = async () => {
        try {
            setLoading(true);
            const payload = {
                ...payroll,
                employeeId: form.getFieldValue("employeeId"),
                period: form.getFieldValue("period")
                    ? form.getFieldValue("period").format("YYYY-MM")
                    : null,
                allowanceIds: selectedAllowanceIds,
            };

            if (id) {
                await axios.put(`http://localhost:8080/api/payrolls/${id}`, payload);
                toast.success("Cập nhật bảng lương thành công");
            } else {
                await axios.post("http://localhost:8080/api/payrolls/save", payload);
                toast.success("Lưu bảng lương thành công");
            }
            navigate("/luong-phuc-loi");
        } catch (err) {
            console.error("Save error", err);
            toast.error("Không thể lưu bảng lương");
        } finally {
            setLoading(false);
        }
    };

    const allowanceColumns = [
        {
            title: "Chọn",
            dataIndex: "id",
            width: 80,
            render: (id) => (
                <Checkbox
                    checked={selectedAllowanceIds.includes(String(id))}
                    disabled={!!payroll?.paidAt}
                    onChange={(e) => {
                        const next = e.target.checked
                            ? [...selectedAllowanceIds, String(id)]
                            : selectedAllowanceIds.filter((i) => i !== String(id));
                        setSelectedAllowanceIds(next);
                        handlePreview(next);
                        debouncedPreview(next);
                    }}
                />
            ),
        },
        { 
            title: "Tên trợ cấp", 
            dataIndex: "name",
            render: (name) => (
                <Space>
                    <BankOutlined style={{ color: '#1890ff' }} />
                    <Text strong>{name}</Text>
                </Space>
            )
        },
        {
            title: "Số tiền",
            dataIndex: "amount",
            width: 150,
            render: (amount) => (
                <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                    {amount != null ? amount.toLocaleString("vi-VN") + " đ" : "-"}
                </Text>
            ),
        },
    ];

    return (
        <div style={{ 
            background: '#f5f7fa', 
            minHeight: '100vh', 
            padding: '24px',
            maxWidth: '100vw',
            overflowX: 'hidden'
        }}>
            <div style={{ 
                maxWidth: '1400px', 
                margin: '0 auto',
                width: '100%',
                padding: '0 8px'
            }}>
                {}
                <Card 
                    style={{ 
                        marginBottom: '24px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        background: '#ffffff',
                        border: '1px solid #e8e8e8'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                            <Title level={2} style={{ margin: 0, color: '#1f2937' }}>
                                <DollarOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
                                {id ? "Chỉnh sửa bảng lương" : "Tạo bảng lương"}
                            </Title>
                            <Text type="secondary" style={{ fontSize: '16px' }}>
                                {id ? "Cập nhật thông tin bảng lương" : "Tạo bảng lương mới cho nhân viên"}
                            </Text>
                        </div>
                        <Space>
                            <Button onClick={() => navigate("/luong-phuc-loi")}>
                                Quay lại
                            </Button>
                        </Space>
                    </div>
                </Card>

                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
                    gap: '24px',
                    alignItems: 'start'
                }}>
                    <div>
                        <Card 
                            title={
                                <Space>
                                    <EditOutlined style={{ color: '#1890ff' }} />
                                    <span>Thông tin cơ bản</span>
                                </Space>
                            }
                            style={{ borderRadius: '12px', height: 'fit-content' }}
                        >
                    <Form form={form} layout="vertical">
                        <Form.Item
                            name="employeeId"
                                    label={
                                        <Space>
                                            <UserOutlined style={{ color: '#1890ff' }} />
                                            <span>Nhân viên</span>
                                        </Space>
                                    }
                            rules={[{ required: true, message: "Chọn nhân viên" }]}
                        >
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <Input 
                                            value={employeeName} 
                                            readOnly 
                                            placeholder="Chưa chọn nhân viên"
                                            prefix={<UserOutlined style={{ color: '#1890ff' }} />}
                                        />
                                        <Button 
                                            type="primary"
                                            onClick={() => setIsModalOpen(true)}
                                            icon={<UserOutlined />}
                                        >
                                            Chọn
                                        </Button>
                            </div>
                        </Form.Item>

                        <Form.Item
                            name="period"
                                    label={
                                        <Space>
                                            <CalendarOutlined style={{ color: '#1890ff' }} />
                                            <span>Kỳ lương</span>
                                        </Space>
                                    }
                            rules={[{ required: true, message: "Chọn kỳ" }]}
                        >
                            <DatePicker
                                picker="month"
                                format="YYYY-MM"
                                        placeholder="Chọn kỳ lương"
                                        style={{ width: '100%' }}
                                        prefix={<CalendarOutlined />}
                                        onChange={(date) => {

                                            const employeeId = form.getFieldValue('employeeId');
                                            if (employeeId && date) {
                                                setTimeout(() => handlePreview(), 100);
                                            }
                                        }}
                            />
                        </Form.Item>
                            </Form>
                        </Card>

                        {}
                        <Card 
                            title={
                                <Space>
                                    <BankOutlined style={{ color: '#1890ff' }} />
                                    <span>Chọn trợ cấp áp dụng</span>
                                    <Badge count={selectedAllowanceIds.length} style={{ backgroundColor: '#52c41a' }} />
                                </Space>
                            }
                            style={{ borderRadius: '12px', marginTop: '16px' }}
                        >
                        <Table
                            rowKey="id"
                            columns={allowanceColumns}
                            dataSource={allowances}
                            pagination={false}
                            bordered
                            size="small"
                                scroll={{ y: 300 }}
                                style={{ borderRadius: '8px' }}
                            />
                            
                            {}
                            <div style={{ 
                                marginTop: '16px',
                                textAlign: 'center',
                                padding: '16px',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '8px'
                            }}>
                            <Button
                                    type="primary"
                                    onClick={handlePreview}
                                    loading={previewLoading}
                                    disabled={!employeeName || !form.getFieldValue('period')}
                                    icon={<TrophyOutlined />}
                                    size="large"
                                    style={{ minWidth: '200px' }}
                                >
                                    {previewLoading ? 'Đang tính toán...' : 'Xem trước bảng lương'}
                            </Button>
                        </div>
                        </Card>
                    </div>

                    <div>
                        {previewLoading ? (
                            <Card style={{ borderRadius: '12px', textAlign: 'center', padding: '60px 0' }}>
                                <Spin size="large" />
                                <div style={{ marginTop: '16px' }}>
                                    <Text type="secondary">Đang tính toán bảng lương...</Text>
                                </div>
                            </Card>
                        ) : payroll ? (
                            <Card 
                                title={
                                    <Space>
                                        <TrophyOutlined style={{ color: '#1890ff' }} />
                                        <span>Chi tiết bảng lương</span>
                                        {payroll?.paidAt && (
                                            <Tag color="green" icon={<CheckCircleOutlined />}>
                                                Đã thanh toán
                                            </Tag>
                                        )}
                                    </Space>
                                }
                                style={{ 
                                    borderRadius: '12px',
                                    minHeight: '500px',
                                    height: 'fit-content'
                                }}
                            >
                                {}
                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '12px',
                                    marginBottom: '20px',
                                    padding: '16px',
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: '8px',
                                    border: '1px solid #e8e8e8'
                                }}>
                                    <Avatar 
                                        size="large" 
                                        icon={<UserOutlined />}
                                        style={{ backgroundColor: '#1890ff' }}
                                    />
                                    <div>
                                        <Title level={4} style={{ margin: 0 }}>
                                            {payroll.employee?.name}
                                        </Title>
                                        <Text type="secondary">
                                            Kỳ lương: {payroll.period}
                                        </Text>
                        </div>
                </div>

                                {}
                                <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
                                    <Col span={12}>
                                        <Statistic
                                            title="Lương cơ bản"
                                            value={payroll.baseSalary}
                                            formatter={(value) => `${value?.toLocaleString("vi-VN")} đ`}
                                            valueStyle={{ color: '#1890ff', fontSize: '18px' }}
                                            prefix={<DollarOutlined />}
                                        />
                                    </Col>
                                    <Col span={12}>
                                        <Statistic
                                            title="Thực lĩnh"
                                            value={payroll.netSalary}
                                            formatter={(value) => `${value?.toLocaleString("vi-VN")} đ`}
                                            valueStyle={{ color: '#52c41a', fontSize: '18px', fontWeight: 'bold' }}
                                            prefix={<TrophyOutlined />}
                                        />
                                    </Col>
                                </Row>

                                {}
                                {payroll.allowances?.length > 0 && (
                                    <div style={{ marginBottom: '20px' }}>
                                        <Title level={5}>
                                            <BankOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                            Trợ cấp ({payroll.allowances.length})
                                        </Title>
                                        <div style={{ 
                                            maxHeight: '200px',
                                            overflowY: 'auto',
                                            border: '1px solid #f0f0f0',
                                            borderRadius: '8px',
                                            padding: '12px'
                                        }}>
                                            {payroll.allowances.map((a) => (
                                                <div key={a.id} style={{ 
                                                    display: 'flex', 
                                                    justifyContent: 'space-between', 
                                                    alignItems: 'center',
                                                    padding: '8px 0',
                                                    borderBottom: '1px solid #f0f0f0'
                                                }}>
                                                    <Space>
                                                        <BankOutlined style={{ color: '#52c41a' }} />
                                                        <Text strong>{a.name}</Text>
                                                    </Space>
                                                    <Space>
                                                        <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                                                            {a.amount?.toLocaleString("vi-VN")} đ
                                                        </Text>
                                                        {!payroll?.paidAt && (
                                                            <Tooltip title="Xóa trợ cấp">
                                                    <Button
                                                        type="text"
                                                        danger
                                                        size="small"
                                                                    icon={<MinusOutlined />}
                                                        onClick={() => {
                                                            const next = selectedAllowanceIds.filter((i) => i !== String(a.id));
                                                            setSelectedAllowanceIds(next);
                                                            handlePreview(next);
                                                            debouncedPreview(next);
                                                        }}
                                                                />
                                                            </Tooltip>
                                                        )}
                                                    </Space>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {}
                                {payroll.bonus?.length > 0 && (
                                    <div style={{ marginBottom: '20px' }}>
                                        <Title level={5}>
                                            <TrophyOutlined style={{ marginRight: '8px', color: '#faad14' }} />
                                            Thưởng ({payroll.bonus.length})
                                        </Title>
                                        <div style={{ 
                                            maxHeight: '150px',
                                            overflowY: 'auto',
                                            border: '1px solid #f0f0f0',
                                            borderRadius: '8px',
                                            padding: '12px'
                                        }}>
                                            {payroll.bonus.map((b, i) => (
                                                <div key={i} style={{ 
                                                    display: 'flex', 
                                                    justifyContent: 'space-between',
                                                    padding: '4px 0',
                                                    borderBottom: '1px solid #f0f0f0'
                                                }}>
                                                    <Text>{b.reason}</Text>
                                                    <Text style={{ color: '#faad14', fontWeight: 'bold' }}>
                                                        {b.amount?.toLocaleString("vi-VN")} đ
                                                    </Text>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {}
                                {payroll.deductions?.length > 0 && (
                                    <div style={{ marginBottom: '20px' }}>
                                        <Title level={5}>
                                            <ExclamationCircleOutlined style={{ marginRight: '8px', color: '#ff4d4f' }} />
                                            Khấu trừ ({payroll.deductions.length})
                                        </Title>
                                        <div style={{ 
                                            maxHeight: '150px',
                                            overflowY: 'auto',
                                            border: '1px solid #f0f0f0',
                                            borderRadius: '8px',
                                            padding: '12px'
                                        }}>
                                            {payroll.deductions.map((d, i) => (
                                                <div key={i} style={{ 
                                                    display: 'flex', 
                                                    justifyContent: 'space-between',
                                                    padding: '4px 0',
                                                    borderBottom: '1px solid #f0f0f0'
                                                }}>
                                                    <Text>{d.reason}</Text>
                                                    <Text style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
                                                        -{d.amount?.toLocaleString("vi-VN")} đ
                                                    </Text>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {}
                                <div style={{ 
                                    marginTop: '20px',
                                    padding: '16px',
                                    backgroundColor: '#f0f8ff',
                                    borderRadius: '8px',
                                    border: '1px solid #d6e4ff'
                                }}>
                                    <Row gutter={[16, 8]}>
                                        <Col span={12}>
                                            <Text strong>Tổng lương gộp:</Text>
                                        </Col>
                                        <Col span={12} style={{ textAlign: 'right' }}>
                                            <Text strong style={{ color: '#1890ff', fontSize: '16px' }}>
                                                {payroll.grossSalary?.toLocaleString("vi-VN")} đ
                                            </Text>
                                        </Col>
                                        <Col span={12}>
                                            <Text strong>Thực lĩnh:</Text>
                                        </Col>
                                        <Col span={12} style={{ textAlign: 'right' }}>
                                            <Text strong style={{ color: '#52c41a', fontSize: '18px' }}>
                                                {payroll.netSalary?.toLocaleString("vi-VN")} đ
                                            </Text>
                                        </Col>
                                    </Row>
                                </div>

                                {}
                                <div style={{ 
                                    marginTop: '20px',
                                    textAlign: 'center',
                                    padding: '16px',
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: '8px'
                                }}>
                                    <Space>
                                <Button
                                    type="primary"
                                    onClick={handleSave}
                                    disabled={!!payroll?.paidAt}
                                            icon={<SaveOutlined />}
                                            size="large"
                                >
                                    Lưu bảng lương
                                </Button>
                                <Button
                                    onClick={() => setPayroll(null)}
                                    disabled={!!payroll?.paidAt}
                                            icon={<ReloadOutlined />}
                                            size="large"
                                >
                                    Tạo lại
                                </Button>
                                    </Space>
                            </div>
                        </Card>
                    ) : (
                            <Card style={{ borderRadius: '12px', textAlign: 'center', padding: '40px 0' }}>
                                <div style={{ color: '#8c8c8c' }}>
                                    <DollarOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                                    <div>
                                        <Text type="secondary" style={{ fontSize: '16px' }}>
                                            Chưa có dữ liệu bảng lương
                                        </Text>
                                    </div>
                                    <div style={{ marginTop: '8px' }}>
                                        <Text type="secondary">
                                            Vui lòng chọn nhân viên và kỳ lương để xem trước
                                        </Text>
                </div>
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
            <EmployeeSelectorModal
                open={isModalOpen}
                onClose={()=>setIsModalOpen(false)}
                onSelect={handleSelectEmployee}
            />
        </div>
    );
};

export default PayrollFormPage;