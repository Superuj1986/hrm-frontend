import { useEffect, useState } from "react";
import {
    Form,
    Input,
    Select,
    DatePicker,
    Spin,
    InputNumber,
    Button,
    Card,
    Row,
    Col,
    Modal,
    Typography,
    Tag,
    Space,
    Divider
} from "antd";
import {
    FileTextOutlined, 
    UserOutlined, 
    DollarOutlined, 
    CalendarOutlined, 
    CheckCircleOutlined,
    EditOutlined
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { useNavigate, useParams } from "react-router-dom";
import EmployeeSelectorModal from "./EmployeeSelectorModal.jsx";
import {toast} from "react-toastify";
import { useNotification } from '../context/NotificationContext';
const { Option } = Select;
const { Title, Text } = Typography;

const ContractPage = ({ 
    open, 
    onClose, 
    onSaved, 
    contract, 
    mode = "add",
    onModeChange 
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [employeeName, setEmployeeName] = useState("");
    const [departmentName,setDepartmentName] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { triggerRefresh } = useNotification();

    const getModalTitle = () => {
        switch (mode) {
            case "view":
                return "Chi tiết Hợp đồng";
            case "edit":
                return "Chỉnh sửa Hợp đồng";
            default:
                return "Thêm mới Hợp đồng";
        }
    };

    const isViewMode = mode === "view";
    const isEditMode = mode === "edit";
    const isAddMode = mode === "add";

    useEffect(() => {
        if (!open) return;
        
        if (contract) {
            form.setFieldsValue({
                ...contract,
                employeeId: contract.employee?.id,
                startDate: contract.startDate ? dayjs(contract.startDate) : null,
                endDate: contract.endDate ? dayjs(contract.endDate) : null
            });
            setEmployeeName(contract.employee?.name || "");
        } else {
            form.resetFields();
            setEmployeeName("");
        }
    }, [contract, open, form]);

    const handleSave = () => {
        setLoading(true);
        form.validateFields().then((values) => {
            const payload = {
                ...values,
                startDate: values.startDate ? values.startDate.format("YYYY-MM-DD") : null,
                endDate: values.endDate ? values.endDate.format("YYYY-MM-DD") : null,
            };

            const request = contract?.id
                ? axios.put(`http://localhost:8080/api/contracts/${contract.id}`, payload)
                : axios.post("http://localhost:8080/api/contracts", payload);

            request
                .then((res) => {
                    if (contract?.id) {
                        toast.success("Cập nhật hợp đồng thành công");
                    } else {
                        toast.success("Thêm hợp đồng thành công");
                    }
                    onSaved && onSaved(res.data);
                    triggerRefresh(); // Refresh notification bell
                    onClose();
                })
                .catch((err) => {
                    console.error(err);
                    toast.error("Không thể lưu hợp đồng");
                })
                .finally(() => {
                    setLoading(false);
                });
        });
    };

    const handleSelectEmployee = (id, name) => {
        form.setFieldsValue({ employeeId: id });
        setEmployeeName(name);
        setIsModalOpen(false);
    };

    const getContractTypeText = (type) => {
        const typeMap = {
            FULL_TIME: "Toàn thời gian",
            PART_TIME: "Bán thời gian",
            INTERNSHIP: "Thực tập",
            FREELANCE: "Tự do"
        };
        return typeMap[type] || type;
    };

    const getStatusText = (status) => {
        const statusMap = {
            ACTIVE: "Hiệu lực",
            EXPIRED: "Hết hạn",
            TERMINATED: "Đã chấm dứt"
        };
        return statusMap[status] || status;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE':
                return 'green';
            case 'EXPIRED':
                return 'volcano';
            case 'TERMINATED':
                return 'red';
            default:
                return 'default';
        }
    };

    return (
        <Modal
            open={open}
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileTextOutlined style={{ color: '#1890ff' }} />
                    {getModalTitle()}
                </div>
            }
            onCancel={onClose}
            footer={null}
            destroyOnHidden
            centered
            width={800}
            styles={{
                body: {
                    maxHeight: "80vh",
                    overflowY: "auto",
                    overflowX: "hidden",
                },
            }}
        >
            <Spin spinning={loading}>
                {isViewMode ? (

                    <div style={{ padding: '16px 0' }}>
                        <div style={{ marginBottom: '24px' }}>
                            <Title level={3} style={{ margin: 0, color: '#1a202c' }}>
                                {contract?.name}
                            </Title>
                            <Text type="secondary" style={{ fontSize: '16px' }}>
                                {getContractTypeText(contract?.contractType)} • {getStatusText(contract?.status)}
                            </Text>
                        </div>

                        <Divider />

                        <div style={{ marginBottom: '24px' }}>
                            <Title level={4} style={{ marginBottom: '16px' }}>
                                <UserOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                Thông tin nhân viên
                            </Title>
                            <div style={{ 
                                padding: '12px', 
                                background: '#f5f5f5', 
                                borderRadius: '8px',
                                border: '1px solid #e8e8e8'
                            }}>
                                <Text strong>{contract?.employee?.name || "Chưa có nhân viên"}</Text>
                            </div>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <Title level={4} style={{ marginBottom: '16px' }}>
                                <DollarOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                Thông tin hợp đồng
                            </Title>
                            <div style={{ 
                                padding: '12px', 
                                background: '#f5f5f5', 
                                borderRadius: '8px',
                                border: '1px solid #e8e8e8'
                            }}>
                                <Row gutter={[16, 16]}>
                                    <Col span={12}>
                                        <Text strong>Loại hợp đồng:</Text>
                                        <br />
                                        <Tag color="blue">{getContractTypeText(contract?.contractType)}</Tag>
                                    </Col>
                                    <Col span={12}>
                                        <Text strong>Mức lương:</Text>
                                        <br />
                                        <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                                            {contract?.salary ? contract.salary.toLocaleString("vi-VN") + " đ" : "Chưa có"}
                                        </Text>
                                    </Col>
                                    <Col span={12}>
                                        <Text strong>Ngày bắt đầu:</Text>
                                        <br />
                                        <Text>{contract?.startDate ? dayjs(contract.startDate).format("DD/MM/YYYY") : "Chưa có"}</Text>
                                    </Col>
                                    <Col span={12}>
                                        <Text strong>Ngày kết thúc:</Text>
                                        <br />
                                        <Text>{contract?.endDate ? dayjs(contract.endDate).format("DD/MM/YYYY") : "Không có"}</Text>
                                    </Col>
                                    <Col span={12}>
                                        <Text strong>Trạng thái:</Text>
                                        <br />
                                        <Tag color={getStatusColor(contract?.status)}>
                                            {getStatusText(contract?.status)}
                                        </Tag>
                                    </Col>
                                </Row>
                            </div>
                        </div>

                        {contract?.notes && (
                            <div style={{ marginBottom: '24px' }}>
                                <Title level={4} style={{ marginBottom: '16px' }}>
                                    Ghi chú
                                </Title>
                                <div style={{ 
                                    padding: '12px', 
                                    background: '#f5f5f5', 
                                    borderRadius: '8px',
                                    border: '1px solid #e8e8e8'
                                }}>
                                    <Text>{contract.notes}</Text>
                                </div>
                            </div>
                        )}

                        <div style={{ textAlign: 'center', marginTop: '32px' }}>
                            <Button 
                                type="primary" 
                                icon={<EditOutlined />}
                                onClick={() => onModeChange && onModeChange("edit")}
                                size="large"
                            >
                                Chỉnh sửa
                            </Button>
                        </div>
                    </div>
                ) : (

                    <Form form={form} layout="vertical" onFinish={handleSave}>
                        <Form.Item
                            name="name"
                            label="Tên hợp đồng"
                            rules={[{ required: true, message: "Vui lòng nhập tên hợp đồng" }]}
                        >
                            <Input 
                                placeholder="Nhập tên hợp đồng"
                                disabled={isViewMode}
                            />
                        </Form.Item>

                        <Form.Item
                            name="employeeId"
                            label="Nhân viên"
                            rules={[{ required: true, message: "Vui lòng chọn nhân viên" }]}
                        >
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <Input 
                                    value={employeeName} 
                                    readOnly 
                                    placeholder="Chưa chọn nhân viên" 
                                    disabled={isViewMode}
                                />
                                {!isViewMode && (
                                    <Button onClick={() => setIsModalOpen(true)}>
                                        Chọn
                                    </Button>
                                )}
                            </div>
                        </Form.Item>

                        <Form.Item
                            name="contractType"
                            label="Loại hợp đồng"
                            rules={[{ required: true, message: "Vui lòng chọn loại hợp đồng" }]}
                        >
                            <Select 
                                placeholder="Chọn loại hợp đồng"
                                disabled={isViewMode}
                            >
                                <Option value="FULL_TIME">Toàn thời gian</Option>
                                <Option value="PART_TIME">Bán thời gian</Option>
                                <Option value="INTERNSHIP">Thực tập</Option>
                                <Option value="FREELANCE">Tự do</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item name="salary" label="Mức lương">
                            <InputNumber
                                min={0}
                                step={100000}
                                style={{ width: '100%' }}
                                disabled={isViewMode}
                                formatter={(value) =>
                                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                                }
                                parser={(value) => value.replace(/\./g, "")}
                            />
                        </Form.Item>

                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item
                                    name="startDate"
                                    label="Ngày bắt đầu"
                                    rules={[{ required: true, message: "Vui lòng chọn ngày bắt đầu" }]}
                                >
                                    <DatePicker 
                                        format="YYYY-MM-DD" 
                                        style={{ width: '100%' }}
                                        disabled={isViewMode}
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item name="endDate" label="Ngày kết thúc">
                                    <DatePicker 
                                        format="YYYY-MM-DD" 
                                        style={{ width: '100%' }}
                                        disabled={isViewMode}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Form.Item name="status" label="Trạng thái">
                            <Select 
                                placeholder="Chọn trạng thái"
                                disabled={isViewMode}
                            >
                                <Option value="ACTIVE">Hiệu lực</Option>
                                <Option value="EXPIRED">Hết hạn</Option>
                                <Option value="TERMINATED">Đã chấm dứt</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item name="notes" label="Ghi chú">
                            <Input.TextArea 
                                rows={3} 
                                placeholder="Nhập ghi chú"
                                disabled={isViewMode}
                            />
                        </Form.Item>

                        {!isViewMode && (
                            <Form.Item>
                                <Button type="primary" htmlType="submit" block size="large">
                                    {isEditMode ? "Cập nhật" : "Thêm mới"}
                                </Button>
                            </Form.Item>
                        )}
                    </Form>
                )}
            </Spin>

            <EmployeeSelectorModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSelect={handleSelectEmployee}
            />
        </Modal>
    );
};

export default ContractPage;
