import React, { useState, useEffect } from "react";
import {
    Modal,
    Form,
    Input,
    Button,
    DatePicker,
    Select,
    InputNumber,
    Space,
    Row, 
    Col,
    Typography,
    Avatar,
    Tag,
    Divider,
    Spin,
    Progress,
    Statistic
} from "antd";
import { 
    PlusOutlined, 
    MinusCircleOutlined,
    TrophyOutlined,
    UserOutlined,
    CalendarOutlined,
    EditOutlined,
    EyeOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    StopOutlined,
    TeamOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import EmployeeSelectorModal from "./EmployeeSelectorModal.jsx";

const { Option } = Select;
const { Title, Text } = Typography;

const PerformanceReviewForm = ({ 
    open, 
    onClose, 
    onAdded, 
    review, 
    mode = "add", 
    onModeChange 
}) => {
    const [form] = Form.useForm();
    const [employees, setEmployees] = useState([]);
    const [departmentName, setDepartmentName] = useState("");
    const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
    const [employeeName, setEmployeeName] = useState("");
    const [loading, setLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(false);

    useEffect(() => {
        if (!open) {
            // Reset data when modal closes
            form.resetFields();
            setEmployeeName("");
            setDepartmentName("");
            setEmployees([]);
            return;
        }
        
        const fetchData = async () => {
            setDataLoading(true);
            try {
                // Only fetch employees if not already loaded
                if (employees.length === 0) {
                    const empRes = await axios.get("http://localhost:8080/api/employees");
                    setEmployees(empRes.data || []);
                }
                
                if (review) {
                    console.log("Loading review data:", review);
                    form.setFieldsValue({
                        employeeId: review.employee?.id,
                        departmentId: review.employee?.department?.id,
                        reviewPeriod: review.reviewPeriod ? dayjs(review.reviewPeriod, "YYYY-MM") : null,
                        status: review.status,
                        goals: review.goals || [],
                        startDate: review.startDate ? dayjs(review.startDate) : null,
                        endDate: review.endDate ? dayjs(review.endDate) : null,
                    });
                    setEmployeeName(review.employee?.name || "");
                    setDepartmentName(review.employee?.department?.name || "");
                    console.log("Set department name:", review.employee?.department?.name);
                } else {
                    form.resetFields();
                    setEmployeeName("");
                    setDepartmentName("");
                }
            } catch (err) {
                toast.error("Không thể tải dữ liệu");
            } finally {
                setDataLoading(false);
            }
        };
        fetchData();
    }, [open, review, form, employees.length]);


    const onFinish = async (values) => {
        setLoading(true);
        try {
            const payload = {
                ...values,
                reviewPeriod: values.reviewPeriod ? values.reviewPeriod.format("YYYY-MM") : null,
                startDate: values.startDate ? dayjs(values.startDate) : null,
                endDate: values.endDate ? dayjs(values.endDate) : null,
            };

            const res = review
                ? await axios.put(`http://localhost:8080/api/performance-reviews/${review.id}`, payload)
                : await axios.post("http://localhost:8080/api/performance-reviews", payload);

            toast.success(review ? "Cập nhật đánh giá thành công" : "Tạo đánh giá thành công");
            onAdded(res.data);
            onClose();
        } catch (err) {
            toast.error("Lưu đánh giá thất bại");
        } finally {
            setLoading(false);
        }
    };

    const handleSelectEmployee = (id, name, department) => {
        console.log("Selected employee:", { id, name, department });
        form.setFieldsValue({
            employeeId: id,
            departmentId: department?.id || null,
        });
        setEmployeeName(name);
        setDepartmentName(department?.name || "");
        setIsEmployeeModalOpen(false);
    };

    const getModalTitle = () => {
        switch (mode) {
            case "view":
                return "Chi tiết Đánh giá Hiệu suất";
            case "edit":
                return "Chỉnh sửa Đánh giá Hiệu suất";
            default:
                return "Tạo Đánh giá Hiệu suất";
        }
    };

    const getModalIcon = () => {
        switch (mode) {
            case "view":
                return <EyeOutlined style={{ color: '#1890ff' }} />;
            case "edit":
                return <EditOutlined style={{ color: '#1890ff' }} />;
            default:
                return <TrophyOutlined style={{ color: '#1890ff' }} />;
        }
    };

    const getStatusColor = (status) => {
        const statusMap = {
            NOT_STARTED: "default",
            IN_PROGRESS: "processing",
            COMPLETED: "success",
            CLOSED: "error"
        };
        return statusMap[status] || "default";
    };

    const getStatusText = (status) => {
        const statusMap = {
            NOT_STARTED: "Chưa bắt đầu",
            IN_PROGRESS: "Đang thực hiện",
            COMPLETED: "Hoàn thành",
            CLOSED: "Đã đóng"
        };
        return statusMap[status] || status;
    };

    const getStatusIcon = (status) => {
        const iconMap = {
            NOT_STARTED: <ClockCircleOutlined />,
            IN_PROGRESS: <ClockCircleOutlined />,
            COMPLETED: <CheckCircleOutlined />,
            CLOSED: <StopOutlined />
        };
        return iconMap[status] || <ClockCircleOutlined />;
    };

    const isViewMode = mode === "view";
    const isEditMode = mode === "edit";
    const isAddMode = mode === "add";

    return (
        <Modal
            open={open}
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {getModalIcon()}
                    {getModalTitle()}
                </div>
            }
            onCancel={onClose}
            footer={null}
            destroyOnHidden
            centered
            width={1000}
            styles={{
                body: {
                    maxHeight: "80vh",
                    overflowY: "auto",
                },
            }}
        >
            <Spin spinning={loading || dataLoading}>
                {isViewMode ? (
                    // View Mode - Display only
                    <div style={{ padding: '16px 0' }}>
                        <Row gutter={[16, 16]}>
                            <Col span={24}>
                                <div style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '12px',
                                    marginBottom: '16px',
                                    padding: '12px',
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: '8px'
                                }}>
                                    <Avatar 
                                        size="large" 
                                        icon={<UserOutlined />}
                                        style={{ backgroundColor: '#1890ff' }}
                                    />
                                    <div>
                                        <Title level={4} style={{ margin: 0 }}>
                                            {review?.employee?.name || 'Chưa chọn nhân viên'}
                                        </Title>
                                        <Text type="secondary">
                                            {review?.employee?.title || ''} - {review?.employee?.departmentName || ''}
                                        </Text>
                                    </div>
                                </div>
                            </Col>
                        </Row>

                        <Divider />

                        <Row gutter={[16, 16]}>
                            <Col span={8}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Kỳ đánh giá:</Text>
                                    <div style={{ 
                                        marginTop: '4px',
                                        padding: '8px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <CalendarOutlined style={{ color: '#1890ff' }} />
                                        {review?.reviewPeriod ? review.reviewPeriod : '-'}
                                    </div>
                                </div>
                            </Col>
                            <Col span={8}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Ngày bắt đầu:</Text>
                                    <div style={{ 
                                        marginTop: '4px',
                                        padding: '8px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <CalendarOutlined style={{ color: '#52c41a' }} />
                                        {review?.startDate ? dayjs(review.startDate).format('DD/MM/YYYY') : '-'}
                                    </div>
                                </div>
                            </Col>
                            <Col span={8}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Ngày kết thúc:</Text>
                                    <div style={{ 
                                        marginTop: '4px',
                                        padding: '8px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <CalendarOutlined style={{ color: '#fa8c16' }} />
                                        {review?.endDate ? dayjs(review.endDate).format('DD/MM/YYYY') : '-'}
                                    </div>
                                </div>
                            </Col>
                        </Row>

                        <Row gutter={[16, 16]}>
                            <Col span={12}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Trạng thái:</Text>
                                    <div style={{ marginTop: '4px' }}>
                                        <Tag 
                                            color={getStatusColor(review?.status)}
                                            icon={getStatusIcon(review?.status)}
                                        >
                                            {getStatusText(review?.status)}
                                        </Tag>
                                    </div>
                                </div>
                            </Col>
                            <Col span={12}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Điểm tổng:</Text>
                                    <div style={{ 
                                        marginTop: '4px',
                                        padding: '8px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <TrophyOutlined style={{ color: '#faad14' }} />
                                        <Text strong style={{ fontSize: '16px' }}>
                                            {review?.overallScore ? review.overallScore.toFixed(2) : '-'}
                                        </Text>
                                    </div>
                                </div>
                            </Col>
                        </Row>

                        {/* Goals Display */}
                        {review?.goals && review.goals.length > 0 && (
                            <div style={{ marginTop: '24px' }}>
                                <Title level={5}>Mục tiêu đánh giá</Title>
                                <div style={{ 
                                    maxHeight: '300px',
                                    overflowY: 'auto',
                                    border: '1px solid #f0f0f0',
                                    borderRadius: '8px',
                                    padding: '12px'
                                }}>
                                    {review.goals.map((goal, index) => (
                                        <div key={index} style={{ 
                                            marginBottom: '12px',
                                            padding: '12px',
                                            backgroundColor: '#fafafa',
                                            borderRadius: '6px',
                                            border: '1px solid #e8e8e8'
                                        }}>
                                            <Row gutter={[16, 8]}>
                                                <Col span={12}>
                                                    <Text strong>{goal.name}</Text>
                                                </Col>
                                                <Col span={6}>
                                                    <Text type="secondary">Target: {goal.target || '-'}</Text>
                                                </Col>
                                                <Col span={6}>
                                                    <Text type="secondary">Achieved: {goal.achieved || '-'}</Text>
                                                </Col>
                                            </Row>
                                            <Row gutter={[16, 8]} style={{ marginTop: '8px' }}>
                                                <Col span={12}>
                                                    <Tag color={getStatusColor(goal.status)}>
                                                        {getStatusText(goal.status)}
                                                    </Tag>
                                                </Col>
                                                <Col span={12}>
                                                    <Text type="secondary">Trọng số: {goal.weight || '-'}</Text>
                                                </Col>
                                            </Row>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div style={{ 
                            marginTop: '24px',
                            textAlign: 'center',
                            padding: '16px',
                            backgroundColor: '#f0f8ff',
                            borderRadius: '8px'
                        }}>
                            <Space>
                                <Button onClick={onClose}>
                                    Đóng
                                </Button>
                                {onModeChange && (
                                    <Button 
                                        type="primary" 
                                        icon={<EditOutlined />}
                                        onClick={() => onModeChange('edit')}
                                    >
                                        Chỉnh sửa
                                    </Button>
                                )}
                            </Space>
                        </div>
                    </div>
                ) : (
                    // Add/Edit Mode - Form
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={onFinish}
                        initialValues={{ status: "NOT_STARTED", goals: [] }}
                    >
                        <Form.Item
                            name="employeeId"
                            label="Nhân viên"
                            rules={[{ required: true, message: "Chọn nhân viên" }]}
                        >
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <Input 
                                    value={employeeName} 
                                    readOnly 
                                    placeholder="Chưa chọn" 
                                    disabled={isViewMode}
                                />
                                {!isViewMode && (
                                    <Button onClick={() => setIsEmployeeModalOpen(true)}>
                                        Chọn
                                    </Button>
                                )}
                            </div>
                        </Form.Item>

                        <Form.Item name="departmentId" label="Phòng ban">
                            <Select disabled style={{ width: '100%' }}>
                                {departmentName ? (
                                    <Option value={form.getFieldValue("departmentId")}>
                                        {departmentName}
                                    </Option>
                                ) : (
                                    <Option value="">Chưa chọn nhân viên</Option>
                                )}
                            </Select>
                        </Form.Item>

                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item
                                    name="reviewPeriod"
                                    label="Kỳ đánh giá"
                                    rules={[{ required: true, message: "Chọn kỳ đánh giá" }]}
                                >
                                    <DatePicker
                                        picker="month"
                                        format="YYYY-MM"
                                        placeholder="Chọn kỳ"
                                        style={{ width: '100%' }}
                                        disabled={isViewMode}
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item name="startDate" label="Ngày bắt đầu">
                                    <DatePicker 
                                        style={{ width: '100%' }} 
                                        format="DD/MM/YYYY" 
                                        disabled={isViewMode}
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item name="endDate" label="Ngày kết thúc">
                                    <DatePicker 
                                        style={{ width: '100%' }} 
                                        format="DD/MM/YYYY" 
                                        disabled={isViewMode}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Form.Item name="status" label="Trạng thái">
                            <Select disabled={isViewMode}>
                                <Option value="NOT_STARTED">Chưa bắt đầu</Option>
                                <Option value="IN_PROGRESS">Đang thực hiện</Option>
                                <Option value="COMPLETED">Hoàn thành</Option>
                                <Option value="CLOSED">Đã đóng</Option>
                            </Select>
                        </Form.Item>

                        {/* Goals */}
                        <Form.List name="goals">
                            {(fields, { add, remove }) => (
                                <>
                                    <div style={{ marginBottom: '8px' }}>
                                        <Text strong>Mục tiêu</Text>
                                    </div>

                                    {fields.map(({ key, name, ...restField }) => (
                                        <Space
                                            key={key}
                                            align="baseline"
                                            style={{ 
                                                display: 'flex', 
                                                flexWrap: 'wrap', 
                                                marginBottom: '8px', 
                                                width: '100%' 
                                            }}
                                        >
                                            <Form.Item
                                                {...restField}
                                                name={[name, "name"]}
                                                rules={[{ required: true, message: "Tên mục tiêu" }]}
                                                style={{ width: '200px' }}
                                            >
                                                <Input placeholder="Tên mục tiêu" disabled={isViewMode} />
                                            </Form.Item>
                                            <Form.Item {...restField} name={[name, "target"]} style={{ width: '100px' }}>
                                                <InputNumber placeholder="Target" disabled={isViewMode} />
                                            </Form.Item>
                                            <Form.Item {...restField} name={[name, "achieved"]} style={{ width: '100px' }}>
                                                <InputNumber placeholder="Achieved" disabled={isViewMode} />
                                            </Form.Item>
                                            <Form.Item {...restField} name={[name, "weight"]} style={{ width: '100px' }}>
                                                <InputNumber placeholder="Trọng số" min={0.1} step={0.1} disabled={isViewMode} />
                                            </Form.Item>
                                            <Form.Item {...restField} name={[name, "status"]} style={{ width: '120px' }}>
                                                <Select placeholder="Trạng thái" disabled={isViewMode}>
                                                    <Option value="NOT_STARTED">Chưa bắt đầu</Option>
                                                    <Option value="IN_PROGRESS">Đang thực hiện</Option>
                                                    <Option value="COMPLETED">Hoàn thành</Option>
                                                    <Option value="FAILED">Thất bại</Option>
                                                </Select>
                                            </Form.Item>
                                            {!isViewMode && (
                                                <MinusCircleOutlined onClick={() => remove(name)} />
                                            )}
                                        </Space>
                                    ))}

                                    {!isViewMode && (
                                        <Form.Item>
                                            <Button
                                                type="dashed"
                                                onClick={() => add()}
                                                block
                                                icon={<PlusOutlined />}
                                            >
                                                Thêm mục tiêu
                                            </Button>
                                        </Form.Item>
                                    )}
                                </>
                            )}
                        </Form.List>

                        <Form.Item style={{ marginTop: '24px', textAlign: 'center' }}>
                            <Space>
                                <Button onClick={onClose}>
                                    Hủy
                                </Button>
                                <Button 
                                    type="primary" 
                                    htmlType="submit" 
                                    loading={loading}
                                    icon={isEditMode ? <EditOutlined /> : <TrophyOutlined />}
                                >
                                    {isEditMode ? "Cập nhật" : "Tạo mới"}
                                </Button>
                            </Space>
                        </Form.Item>
                    </Form>
                )}
            </Spin>
            
            <EmployeeSelectorModal
                open={isEmployeeModalOpen}
                onClose={() => setIsEmployeeModalOpen(false)}
                onSelect={handleSelectEmployee}
            />
        </Modal>
    );
};

export default PerformanceReviewForm;
