
import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Button, Spin, Typography, Tag, Space, Divider } from "antd";
import axios from "axios";
import { toast } from "react-toastify";
import EmployeeSelectorModal from "./EmployeeSelectorModal.jsx";
import { BankOutlined, CrownOutlined, UserOutlined, EditOutlined } from "@ant-design/icons";
const { Option } = Select;
const { Title, Text } = Typography;

const DepartmentAdd = ({ open, onClose, onAdded, department, mode = "add", onModeChange }) => {
    const [form] = Form.useForm();
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
    const [employeeName, setEmployeeName] = useState("");

    useEffect(() => {
        if (!open) return;
        axios
            .get("http://localhost:8080/api/positions")
            .then((res) => setPositions(res.data || []))
            .catch(() => toast.error("Không thể tải danh sách vị trí"));

        if (department) {
            form.setFieldsValue({
                name: department.name,
                description: department.description,
                positionIds: department.positions?.map((p) => p.id) || [],
                managerId: department.managerId, // chỉ set id
            });

            setEmployeeName(department.managerName || "");
        } else {
            form.resetFields();
            setEmployeeName("");
        }
    }, [department, open, form]);

    const handleFinish = async (values) => {
        setLoading(true);
        try {
            const selectedIds = values.positionIds || [];
            const newPositions = (values.newPositions || []).filter((p) => p.trim() !== "");
            let newIds = [];

            if (newPositions.length > 0) {
                const created = await axios.post(
                    "http://localhost:8080/api/positions/bulk",
                    newPositions.map((name) => ({ name }))
                );
                newIds = created.data.map((p) => p.id);
            }

            const payload = {
                name: values.name,
                description: values.description,
                positionIds: [...selectedIds, ...newIds],
                managerId: values.managerId, // chỉ gửi id
            };

            const res = department
                ? await axios.put(`http://localhost:8080/api/departments/${department.id}`, payload)
                : await axios.post("http://localhost:8080/api/departments", payload);

            toast.success(department ? "Cập nhật thành công" : "Thêm thành công");
            onAdded(res.data);
            onClose();
        } catch (error) {
            toast.error("Không thể lưu: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectEmployee = (id, name) => {
        form.setFieldsValue({ managerId: id });
        setEmployeeName(name);
        setIsEmployeeModalOpen(false);
    };

    const getModalTitle = () => {
        switch (mode) {
            case "view":
                return "Chi tiết Phòng ban";
            case "edit":
                return "Chỉnh sửa Phòng ban";
            default:
                return "Thêm mới Phòng ban";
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
                    <BankOutlined style={{ color: '#1890ff' }} />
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
                        <div style={{ marginBottom: '24px' }}>
                            <Title level={3} style={{ margin: 0, color: '#1a202c' }}>
                                {department?.name}
                            </Title>
                            <Text type="secondary" style={{ fontSize: '16px' }}>
                                {department?.description || "Không có mô tả"}
                            </Text>
                        </div>

                        <Divider />

                        <div style={{ marginBottom: '24px' }}>
                            <Title level={4} style={{ marginBottom: '16px' }}>
                                <UserOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                Quản lý
                            </Title>
                            <div style={{ 
                                padding: '12px', 
                                background: '#f5f5f5', 
                                borderRadius: '8px',
                                border: '1px solid #e8e8e8'
                            }}>
                                <Text strong>{employeeName || "Chưa có quản lý"}</Text>
                            </div>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <Title level={4} style={{ marginBottom: '16px' }}>
                                <CrownOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                Các vị trí
                            </Title>
                            <div style={{ 
                                padding: '12px', 
                                background: '#f5f5f5', 
                                borderRadius: '8px',
                                border: '1px solid #e8e8e8'
                            }}>
                                {department?.positions?.length > 0 ? (
                                    <Space wrap>
                                        {department.positions.map((position, index) => (
                                            <Tag key={index} color="blue" style={{ marginBottom: '4px' }}>
                                                {position.name}
                                            </Tag>
                                        ))}
                                    </Space>
                                ) : (
                                    <Text type="secondary">Chưa có vị trí nào</Text>
                                )}
                            </div>
                        </div>

                        <div style={{ textAlign: 'center', marginTop: '32px' }}>
                            <Button 
                                type="primary" 
                                icon={<EditOutlined />}
                                onClick={() => onModeChange("edit")}
                                size="large"
                            >
                                Chỉnh sửa
                            </Button>
                        </div>
                    </div>
                ) : (

                    <Form form={form} layout="vertical" onFinish={handleFinish}>
                        <Form.Item
                            label="Tên phòng ban"
                            name="name"
                            rules={[{ required: true, message: "Vui lòng nhập tên phòng ban" }]}
                        >
                            <Input 
                                placeholder="Nhập tên phòng ban"
                                disabled={isViewMode}
                            />
                        </Form.Item>
                        <Form.Item label="Mô tả" name="description">
                            <Input.TextArea 
                                rows={3} 
                                placeholder="Nhập mô tả phòng ban"
                                disabled={isViewMode}
                            />
                        </Form.Item>
                        <Form.Item name="managerId" hidden>
                            <Input />
                        </Form.Item>

                        <Form.Item
                            label="Nhân viên quản lý"
                            required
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
                        <Form.Item label="Chọn vị trí có sẵn" name="positionIds">
                            <Select
                                mode="multiple"
                                allowClear
                                placeholder="Chọn vị trí"
                                showSearch
                                optionFilterProp="children"
                                disabled={isViewMode}
                            >
                                {positions.map((p) => (
                                    <Select.Option key={p.id} value={p.id}>
                                        {p.name}
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>
                        <Form.Item label="Thêm vị trí mới" name="newPositions">
                            <Select 
                                mode="tags" 
                                placeholder="Nhập tên vị trí mới, Enter để thêm" 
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
                open={isEmployeeModalOpen}
                onClose={() => setIsEmployeeModalOpen(false)}
                onSelect={handleSelectEmployee}
            />
        </Modal>
    );
};

export default DepartmentAdd;
