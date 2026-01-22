
import React, { useEffect } from "react";
import { Modal, Form, Input, Checkbox, Button, Divider, Space } from "antd";
import axios from "axios";
import { toast } from "react-toastify";
import { ALL_PERMISSIONS } from "../constants/permissions";
const RoleFormModal = ({ open, onClose, roleData, onSaved }) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (roleData && open) {
            form.setFieldsValue({
                name: roleData.name,
                permissions: roleData.permissions || [],
            });
        } else if (open) {
            form.resetFields();
        }
    }, [roleData, open]);

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            const payload = {
                name: values.name,
                permissions: values.permissions || [],
            };
            console.log(payload)

            let res;
            if (roleData) {
                res = await axios.patch(`http://localhost:8080/api/roles/${roleData.id}`, payload);
                toast.success("Cập nhật vai trò thành công");
            } else {
                res = await axios.post("http://localhost:8080/api/roles", payload);
                toast.success("Thêm vai trò thành công");
            }

            onSaved(res.data);
            onClose();
        } catch (err) {
            toast.error("Không thể lưu vai trò");
        }
    };

    const handleSelectGroup = (groupKey, selectAll) => {
        const current = form.getFieldValue("permissions") || [];
        const groupPerms = ALL_PERMISSIONS[groupKey] || [];

        let newPerms;
        if (selectAll) {
            newPerms = Array.from(new Set([...current, ...groupPerms]));
        } else {
            newPerms = current.filter((p) => !groupPerms.includes(p));
        }
        form.setFieldsValue({ permissions: newPerms });
    };

    return (
        <Modal
            title={roleData ? "Chỉnh sửa vai trò" : "Thêm vai trò"}
            open={open}
            onCancel={onClose}
            onOk={handleSave}
            okText="Lưu"
            cancelText="Hủy"
            width={800}
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    name="name"
                    label="Tên vai trò"
                    rules={[{ required: true, message: "Vui lòng nhập tên vai trò" }]}
                >
                    <Input />
                </Form.Item>

                <Form.Item name="permissions" label="Quyền hạn">
                    <Checkbox.Group style={{ width: "100%" }}>
                        {Object.keys(ALL_PERMISSIONS).map((groupKey) => {
                            const perms = ALL_PERMISSIONS[groupKey];
                            if (!perms || perms.length === 0) return null;
                            return (
                                <div key={groupKey} className="mb-4 border p-3 rounded">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="font-semibold">{groupKey}</h3>
                                        <Space>
                                            <Button
                                                size="small"
                                                type="link"
                                                onClick={() => handleSelectGroup(groupKey, true)}
                                            >
                                                Chọn hết
                                            </Button>
                                            <Button
                                                size="small"
                                                type="link"
                                                danger
                                                onClick={() => handleSelectGroup(groupKey, false)}
                                            >
                                                Bỏ hết
                                            </Button>
                                        </Space>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {perms.map((perm) => (
                                            <Checkbox key={perm} value={perm}>
                                                {perm}
                                            </Checkbox>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </Checkbox.Group>
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default RoleFormModal;