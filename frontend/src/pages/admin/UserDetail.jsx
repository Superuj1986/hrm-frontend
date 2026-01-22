import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Card,
    Button,
    Tag,
    Row,
    Col,
    Divider,
    Progress,
    Space,
    Spin,
} from "antd";
import {
    MailOutlined,
    PhoneOutlined,
    UserOutlined,
    HomeOutlined,
    CheckCircleOutlined,
    StopOutlined,
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";
import {ALL_PERMISSIONS} from "../../constants/permissions.js";
const UserDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const totalPermissions = Object.values(ALL_PERMISSIONS).flat().length;

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get(`http://localhost:8080/api/users/${id}`);
                setUser(res.data);
            } catch (err) {
                toast.error("Không thể tải thông tin người dùng");
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center py-10">
                <Spin />
            </div>
        );
    }

    if (!user) {
        return <p className="text-center text-gray-500">Không tìm thấy người dùng</p>;
    }

    const userPermissions = new Set(
        user.roles?.flatMap((r) => r.permissions) || []
    );

    const owned = userPermissions.size;
    const percent = totalPermissions
        ? Math.round((owned / totalPermissions) * 100)
        : 0;

    const grouped = {};
    Object.keys(ALL_PERMISSIONS).forEach((groupKey) => {
        grouped[groupKey] = ALL_PERMISSIONS[groupKey].map((perm) => ({
            code: perm,
            has: userPermissions.has(perm),
        }));
    });

    return (
        <div className="bg-white rounded-xl shadow p-6 m-5">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold">Thông tin người dùng</h2>
                    <p className="text-gray-500">
                        Xem chi tiết thông tin và hoạt động của người dùng
                    </p>
                </div>
                <Space>
                    <Button onClick={() => navigate("/nguoi-dung")}>
                        Hủy
                    </Button>
                </Space>
            </div>

            <Card className="mb-6">
                <Row gutter={16} align="middle">
                    <Col xs={24} md={6} className="flex justify-center">
                        <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-4xl">
                            <UserOutlined />
                        </div>
                    </Col>
                    <Col xs={24} md={18}>
                        <h3 className="text-xl font-semibold">{user.username}</h3>
                        <p>ID: {user.id}</p>
                        <p>
                            <MailOutlined /> {user.email}
                        </p>
                        <p>
                            <PhoneOutlined /> {user.phone || "Chưa cập nhật"}
                        </p>
                        <Tag color={user.status === "ACTIVE" ? "green" : "red"}>
                            {user.status === "ACTIVE" ? (
                                <>
                                    <CheckCircleOutlined /> Hoạt động
                                </>
                            ) : (
                                <>
                                    <StopOutlined /> Không hoạt động
                                </>
                            )}
                        </Tag>
                    </Col>
                </Row>
            </Card>

            <Row gutter={16} className="mb-6">
                <Col xs={24} md={12}>
                    <Card title="Thông tin cá nhân">
                        <p>
                            <UserOutlined /> Họ và tên: {user.fullName || user.username}
                        </p>
                        <p>
                            <MailOutlined /> Email: {user.email}
                        </p>
                        <p>
                            <PhoneOutlined /> Số điện thoại: {user.phone || "Chưa cập nhật"}
                        </p>
                        <p>
                            <HomeOutlined /> Địa chỉ: {user.address || "Chưa cập nhật"}
                        </p>
                    </Card>
                </Col>
                <Col xs={24} md={12}>
                    <Card title="Thông tin hệ thống">
                        <p>
                            Trạng thái:{" "}
                            {user.status === "active" ? "Hoạt động" : "Không hoạt động"}
                        </p>
                        <p>
                            Ngày tạo:{" "}
                            {user.createdAt
                                ? new Date(user.createdAt).toLocaleDateString("vi-VN")
                                : "N/A"}
                        </p>
                        <p>
                            Ngày cập nhật:{" "}
                            {user.updatedAt
                                ? new Date(user.updatedAt).toLocaleDateString("vi-VN")
                                : "N/A"}
                        </p>
                    </Card>
                </Col>
            </Row>

            <Card title="Quyền hạn">
                <div className="mb-4">
                    <p className="font-medium">
                        Tổng quan quyền hạn: {owned}/{totalPermissions}
                    </p>
                    <Progress percent={percent} status="active" />
                </div>

                {Object.keys(grouped).map((groupKey) => {
                    const perms = grouped[groupKey];
                    const activeCount = perms.filter((p) => p.has).length;
                    if (perms.length === 0) return null;
                    return (
                        <div key={groupKey} className="mb-4">
                            <Divider orientation="left">
                                {groupKey} <Tag color="blue">{activeCount}</Tag>
                            </Divider>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                {perms.map((p) => (
                                    <Tag key={p.code} color={p.has ? "green" : "default"}>
                                        {p.code}
                                    </Tag>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </Card>
        </div>
    );
};

export default UserDetail;