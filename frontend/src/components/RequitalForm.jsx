import React, { useEffect, useState } from "react";
import {
    Modal, 
    Form, 
    Input, 
    InputNumber, 
    DatePicker, 
    Select, 
    Button, 
    Spin, 
    Space, 
    Col, 
    Row,
    Typography,
    Avatar,
    Tag,
    Divider
} from "antd";
import {
    TrophyOutlined, 
    ExclamationCircleOutlined, 
    UserOutlined,
    DollarOutlined,
    CalendarOutlined,
    EditOutlined,
    EyeOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import EmployeeSelectorModal from "./EmployeeSelectorModal.jsx";
const { Option } = Select;
const { Title, Text } = Typography;

const RequitalForm = ({ 
    open, 
    onClose, 
    onAdded, 
    requital, 
    mode = "add", 
    onModeChange 
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [employeeName, setEmployeeName] = useState("");
    const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);

    useEffect(() => {
        if (!open) return;
        
        if (requital) {
            form.setFieldsValue({
                ...requital,
                employeeId: requital.employee?.id,
                date: requital.date ? dayjs(requital.date) : null,
                period: requital.period ? dayjs(requital.period, "YYYY-MM") : null,
            });
            setEmployeeName(requital.employee?.name || "");
        } else {
            form.resetFields();
            setEmployeeName("");
        }
    }, [open, requital, form]);

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const payload = {
                ...values,
                date: values.date ? values.date.format("YYYY-MM-DD") : null,
                period: values.period ? values.period.format("YYYY-MM") : null,
            };
            
            const res = requital
                ? await axios.put(`http://localhost:8080/api/requitals/${requital.id}`, payload)
                : await axios.post("http://localhost:8080/api/requitals", payload);

            toast.success(requital ? "Cập nhật thành công" : "Tạo mới thành công");
            onAdded(res.data);
            onClose();
        } catch (error) {
            toast.error("Lưu thất bại: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectEmployee = (id, name) => {
        form.setFieldsValue({ employeeId: id });
        setEmployeeName(name);
        setIsEmployeeModalOpen(false);
    };

    const getModalTitle = () => {
        switch (mode) {
            case "view":
                return "Chi tiết Thưởng/Kỷ luật";
            case "edit":
                return "Chỉnh sửa Thưởng/Kỷ luật";
            default:
                return "Thêm Thưởng/Kỷ luật";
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
            width={800}
            styles={{
                body: {
                    maxHeight: "80vh",
                    overflowY: "auto",
                },
            }}
        >
            <Spin spinning={loading}>
                {isViewMode ? (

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
                                            {requital?.employee?.name || 'Chưa chọn nhân viên'}
                                        </Title>
                                        <Text type="secondary">
                                            {requital?.employee?.title || ''}
                                        </Text>
                                    </div>
                                </div>
                            </Col>
                        </Row>

                        <Divider />

                        <Row gutter={[16, 16]}>
                            <Col span={12}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Lý do:</Text>
                                    <div style={{ 
                                        marginTop: '4px',
                                        padding: '8px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '4px'
                                    }}>
                                        {requital?.reason || '-'}
                                    </div>
                                </div>
                            </Col>
                            <Col span={12}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Số tiền:</Text>
                                    <div style={{ 
                                        marginTop: '4px',
                                        padding: '8px',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <DollarOutlined style={{ 
                                            color: requital?.type === 'REWARD' ? '#52c41a' : '#ff4d4f' 
                                        }} />
                                        <Text strong style={{ 
                                            color: requital?.type === 'REWARD' ? '#52c41a' : '#ff4d4f',
                                            fontSize: '16px'
                                        }}>
                                            {requital?.amount ? requital.amount.toLocaleString('vi-VN') + ' đ' : '-'}
                                        </Text>
                                    </div>
                                </div>
                            </Col>
                        </Row>

                        <Row gutter={[16, 16]}>
                            <Col span={8}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Ngày:</Text>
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
                                        {requital?.date ? dayjs(requital.date).format('DD/MM/YYYY') : '-'}
                                    </div>
                                </div>
                            </Col>
                            <Col span={8}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Kỳ:</Text>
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
                                        {requital?.period ? dayjs(requital.period).format('MM/YYYY') : '-'}
                                    </div>
                                </div>
                            </Col>
                            <Col span={8}>
                                <div style={{ marginBottom: '16px' }}>
                                    <Text strong>Loại:</Text>
                                    <div style={{ marginTop: '4px' }}>
                                        <Tag 
                                            color={requital?.type === 'REWARD' ? 'green' : 'red'}
                                            icon={requital?.type === 'REWARD' ? <TrophyOutlined /> : <ExclamationCircleOutlined />}
                                        >
                                            {requital?.type === 'REWARD' ? 'Thưởng' : 'Kỷ luật'}
                                        </Tag>
                                    </div>
                                </div>
                            </Col>
                        </Row>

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

                    <Form form={form} layout="vertical" onFinish={onFinish}>
                        <Form.Item
                            name="employeeId"
                            label="Nhân viên"
                            rules={[{ required: true, message: "Chọn nhân viên" }]}
                        >
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <Input 
                                    value={employeeName} 
                                    readOnly 
                                    placeholder="Chưa chọn nhân viên" 
                                    disabled={isViewMode}
                                />
                                {!isViewMode && (
                                    <Button onClick={() => setIsEmployeeModalOpen(true)}>
                                        Chọn
                                    </Button>
                                )}
                            </div>
                        </Form.Item>

                        <Form.Item
                            name="reason"
                            label="Lý do"
                            rules={[{ required: true, message: "Nhập lý do" }]}
                        >
                            <Input disabled={isViewMode} />
                        </Form.Item>

                        <Form.Item name="amount" label="Số tiền">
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
                            <Col span={8}>
                                <Form.Item name="date" label="Ngày">
                                    <DatePicker 
                                        style={{ width: '100%' }} 
                                        format="DD/MM/YYYY" 
                                        disabled={isViewMode}
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item
                                    name="period"
                                    label="Kỳ"
                                    rules={[{ required: true, message: "Chọn kỳ" }]}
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
                                <Form.Item
                                    name="type"
                                    label="Loại"
                                    rules={[{ required: true, message: "Chọn loại" }]}
                                >
                                    <Select disabled={isViewMode}>
                                        <Option value="REWARD">Thưởng</Option>
                                        <Option value="DISCIPLINE">Kỷ luật</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>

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

export default RequitalForm;
