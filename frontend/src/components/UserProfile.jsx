import React, { useState, useEffect, useContext } from "react";
import {
    Drawer,
    Form,
    Input,
    Button,
    Space,
    Typography,
    Avatar,
    Divider,
    Select,
    Card,
    Tag,
    Spin
} from "antd";
import {
    UserOutlined,
    EditOutlined,
    SaveOutlined,
    CloseOutlined,
    MailOutlined,
    PhoneOutlined,
    KeyOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext";

const { Title, Text } = Typography;
const { Password } = Input;

const UserProfile = ({ open, onClose }) => {
    const { user, updateUser } = useContext(AuthContext);
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [userInfo, setUserInfo] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const fetchCurrentUser = async () => {
        try {
            setLoading(true);
            const res = await axios.get("http://localhost:8080/auth/verify");
            setUserInfo(res.data);
            
            // Set form values
            form.setFieldsValue({
                username: res.data.username,
                email: res.data.email,
                phone: res.data.phone,
                status: res.data.status
            });
        } catch (error) {
            console.error(error);
            toast.error("Không thể tải thông tin người dùng");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            fetchCurrentUser();
            setIsEditing(false);
        }
    }, [open]);

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);
            
            // Only send fields that have values
            const updateData = {};
            if (values.username) updateData.username = values.username;
            if (values.email) updateData.email = values.email;
            if (values.phone) updateData.phone = values.phone;
            if (values.password) updateData.password = values.password;
            if (values.status) updateData.status = values.status;

            const res = await axios.put(`http://localhost:8080/api/users/${userInfo.id}`, updateData);
            
            setUserInfo(res.data);
            setIsEditing(false);
            toast.success("Cập nhật thông tin thành công");
            
            // Update context if needed
            if (updateUser) {
                updateUser(res.data);
            }
        } catch (error) {
            console.error(error);
            toast.error("Có lỗi xảy ra khi cập nhật");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        // Reset form to original values
        if (userInfo) {
            form.setFieldsValue({
                username: userInfo.username,
                email: userInfo.email,
                phone: userInfo.phone,
                status: userInfo.status,
                password: ""
            });
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE': return 'green';
            case 'INACTIVE': return 'red';
            case 'SUSPENDED': return 'orange';
            default: return 'default';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'ACTIVE': return 'Hoạt động';
            case 'INACTIVE': return 'Không hoạt động';
            case 'SUSPENDED': return 'Tạm khóa';
            default: return status;
        }
    };

    return (
        <Drawer
            title={
                <Space>
                    <UserOutlined style={{ color: '#1890ff' }} />
                    <span>Thông tin cá nhân</span>
                </Space>
            }
            placement="right"
            width={400}
            open={open}
            onClose={onClose}
            maskClosable={true}
            destroyOnClose
            extra={
                <Space>
                    {isEditing ? (
                        <>
                            <Button icon={<CloseOutlined />} onClick={handleCancel}>
                                Hủy
                            </Button>
                            <Button 
                                type="primary" 
                                icon={<SaveOutlined />} 
                                onClick={handleSave}
                                loading={loading}
                            >
                                Lưu
                            </Button>
                        </>
                    ) : (
                        <Button 
                            type="primary" 
                            icon={<EditOutlined />} 
                            onClick={() => setIsEditing(true)}
                        >
                            Chỉnh sửa
                        </Button>
                    )}
                </Space>
            }
        >
            {loading && !userInfo ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <Spin size="large" />
                    <div style={{ marginTop: '16px' }}>
                        <Text type="secondary">Đang tải thông tin...</Text>
                    </div>
                </div>
            ) : userInfo ? (
                <div>
                    {/* Avatar & Basic Info */}
                    <Card style={{ marginBottom: '16px', textAlign: 'center' }}>
                        <Avatar 
                            size={80} 
                            icon={<UserOutlined />} 
                            style={{ backgroundColor: '#1890ff', marginBottom: '16px' }}
                        />
                        <Title level={4} style={{ margin: 0 }}>
                            {userInfo.username}
                        </Title>
                        <Text type="secondary">{userInfo.email}</Text>
                        <div style={{ marginTop: '8px' }}>
                            <Tag color={getStatusColor(userInfo.status)}>
                                {getStatusText(userInfo.status)}
                            </Tag>
                        </div>
                    </Card>

                    {/* Roles */}
                    {userInfo.roles && userInfo.roles.length > 0 && (
                        <Card style={{ marginBottom: '16px' }}>
                            <Title level={5}>Vai trò</Title>
                            <Space wrap>
                                {userInfo.roles.map(role => (
                                    <Tag key={role.id} color="blue">
                                        {role.name}
                                    </Tag>
                                ))}
                            </Space>
                        </Card>
                    )}

                    <Divider />

                    {/* Edit Form */}
                    <Form
                        form={form}
                        layout="vertical"
                        disabled={!isEditing}
                    >
                        <Form.Item
                            name="username"
                            label={
                                <Space>
                                    <UserOutlined />
                                    <span>Tên đăng nhập</span>
                                </Space>
                            }
                            rules={[
                                { required: true, message: 'Vui lòng nhập tên đăng nhập' }
                            ]}
                        >
                            <Input placeholder="Nhập tên đăng nhập" />
                        </Form.Item>

                        <Form.Item
                            name="email"
                            label={
                                <Space>
                                    <MailOutlined />
                                    <span>Email</span>
                                </Space>
                            }
                            rules={[
                                { required: true, message: 'Vui lòng nhập email' },
                                { type: 'email', message: 'Email không hợp lệ' }
                            ]}
                        >
                            <Input placeholder="Nhập email" />
                        </Form.Item>

                        <Form.Item
                            name="phone"
                            label={
                                <Space>
                                    <PhoneOutlined />
                                    <span>Số điện thoại</span>
                                </Space>
                            }
                        >
                            <Input placeholder="Nhập số điện thoại" />
                        </Form.Item>

                        {isEditing && (
                            <Form.Item
                                name="password"
                                label={
                                    <Space>
                                        <KeyOutlined />
                                        <span>Mật khẩu mới (để trống nếu không đổi)</span>
                                    </Space>
                                }
                            >
                                <Password placeholder="Nhập mật khẩu mới" />
                            </Form.Item>
                        )}

                        <Form.Item
                            name="status"
                            label="Trạng thái"
                        >
                            <Select placeholder="Chọn trạng thái" disabled>
                                <Select.Option value="ACTIVE">Hoạt động</Select.Option>
                                <Select.Option value="INACTIVE">Không hoạt động</Select.Option>
                                <Select.Option value="SUSPENDED">Tạm khóa</Select.Option>
                            </Select>
                        </Form.Item>
                    </Form>
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <Text type="secondary">Không thể tải thông tin người dùng</Text>
                </div>
            )}
        </Drawer>
    );
};

export default UserProfile;