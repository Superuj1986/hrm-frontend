
import { Modal, Form, Input, Button, Spin, Typography, Tag, Space, Divider } from "antd";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { CrownOutlined, EditOutlined } from "@ant-design/icons";
const { Title, Text } = Typography;

const PositionModal = ({ open, onClose, position, onSaved, mode = "add", onModeChange }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!open) return;
        if (position) {
            form.setFieldsValue(position);
        } else {
            form.resetFields();
        }
    }, [position, open, form]);

    const getModalTitle = () => {
        switch (mode) {
            case "view":
                return "Chi tiết Vị trí";
            case "edit":
                return "Chỉnh sửa Vị trí";
            default:
                return "Thêm mới Vị trí";
        }
    };

    const isViewMode = mode === "view";
    const isEditMode = mode === "edit";
    const isAddMode = mode === "add";

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const values = await form.validateFields();
            let res;
            if (position) {
                res = await axios.put(`http://localhost:8080/api/positions/${position.id}`, values);
                toast.success("Cập nhật vị trí thành công");
            } else {
                res = await axios.post("http://localhost:8080/api/positions", values);
                toast.success("Thêm vị trí thành công");
            }
            onSaved?.(res.data);
            onClose();
        } catch (err) {
            toast.error("Không thể lưu vị trí");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            open={open}
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CrownOutlined style={{ color: '#52c41a' }} />
                    {getModalTitle()}
                </div>
            }
            onCancel={onClose}
            footer={null}
            destroyOnHidden
            centered
            width={600}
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
                                {position?.name}
                            </Title>
                            <Text type="secondary" style={{ fontSize: '16px' }}>
                                {position?.description || "Không có mô tả"}
                            </Text>
                        </div>

                        <Divider />

                        <div style={{ marginBottom: '24px' }}>
                            <Title level={4} style={{ marginBottom: '16px' }}>
                                <CrownOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                Thông tin vị trí
                            </Title>
                            <div style={{ 
                                padding: '12px', 
                                background: '#f5f5f5', 
                                borderRadius: '8px',
                                border: '1px solid #e8e8e8'
                            }}>
                                <div style={{ marginBottom: '12px' }}>
                                    <Text strong>Tên vị trí:</Text>
                                    <br />
                                    <Text>{position?.name}</Text>
                                </div>
                                <div>
                                    <Text strong>Mô tả:</Text>
                                    <br />
                                    <Text>{position?.description || "Không có mô tả"}</Text>
                                </div>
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

                    <Form form={form} layout="vertical" onFinish={handleSubmit}>
                        <Form.Item
                            label="Tên vị trí"
                            name="name"
                            rules={[{ required: true, message: "Nhập tên vị trí" }]}
                        >
                            <Input 
                                placeholder="Nhập tên vị trí"
                                disabled={isViewMode}
                            />
                        </Form.Item>
                        <Form.Item label="Mô tả" name="description">
                            <Input.TextArea 
                                rows={3} 
                                placeholder="Nhập mô tả vị trí"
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
        </Modal>
    );
};

export default PositionModal;
