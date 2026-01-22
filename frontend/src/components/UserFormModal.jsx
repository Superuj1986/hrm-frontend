
import React, { useEffect } from "react";
import { Modal, Form, Input, Select, Button } from "antd";
import axios from "axios";
import { toast } from "react-toastify";
const { Option } = Select;

const UserFormModal = ({ open, onClose, userData, onSaved, roles }) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (userData && open) {
            form.setFieldsValue({
                username: userData.username,
                email: userData.email,
                phone: userData.phone,
                status: userData.status,
                roles: userData.roles?.map((r) => r.id) || [],
            });
        } else if (open) {
            form.resetFields();
        }
    }, [userData, open]);

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            const payload = {
                username: values.username,
                email: values.email,
                phone: values.phone,
                password: values.password,
                status: values.status,
                roleIds: values.roles || [],
            };

            let res;
            if (userData) {
                res = await axios.put(
                    `http://localhost:8080/api/users/${userData.id}`,
                    payload
                );
                toast.success("Cập nhật người dùng thành công");
            } else {
                res = await axios.post("http://localhost:8080/api/users", payload);
                toast.success("Thêm người dùng thành công");
            }

            onSaved(res.data);
            onClose();
        } catch (err) {
            toast.error("Không thể lưu người dùng");
        }
    };

    return (
        <Modal
            title={userData ? "Chỉnh sửa người dùng" : "Thêm người dùng"}
            open={open}
            onCancel={onClose}
            onOk={handleSave}
            okText="Lưu"
            cancelText="Hủy"
            width={600}
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    name="username"
                    label="Tên đăng nhập"
                    rules={[{ required: true, message: "Vui lòng nhập tên đăng nhập" }]}
                >
                    <Input />
                </Form.Item>

                <Form.Item
                    name="email"
                    label="Email"
                    rules={[
                        { required: true, message: "Vui lòng nhập email" },
                        { type: "email", message: "Email không hợp lệ" },
                    ]}
                >
                    <Input />
                </Form.Item>

                <Form.Item name="phone" label="Số điện thoại">
                    <Input />
                </Form.Item>

                {!userData && (
                    <Form.Item
                        name="password"
                        label="Mật khẩu"
                        rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
                    >
                        <Input.Password />
                    </Form.Item>
                )}

                <Form.Item
                    name="status"
                    label="Trạng thái"
                    rules={[{ required: true, message: "Vui lòng chọn trạng thái" }]}
                >
                    <Select>
                        <Option value="ACTIVE">Hoạt động</Option>
                        <Option value="INACTIVE">Không hoạt động</Option>
                    </Select>
                </Form.Item>

                <Form.Item name="roles" label="Vai trò">
                    <Select mode="multiple" placeholder="Chọn vai trò">
                        {roles.map((role) => (
                            <Option key={role.id} value={role.id}>
                                {role.name}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default UserFormModal;