import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Card, Spin, Tag, Button, Divider } from "antd";
import {
    ArrowLeftOutlined,
    TeamOutlined,
    ApartmentOutlined,
    FileTextOutlined,
    DollarOutlined,
    LineChartOutlined,
    TrophyOutlined,
    BarChartOutlined,
    UserOutlined,
    SafetyOutlined,
} from "@ant-design/icons";
import { toast } from "react-toastify";
import {ALL_PERMISSIONS} from "../../constants/permissions.js";
const RoleDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchRole = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/roles/${id}`);
            setRole(res.data);
        } catch (err) {
            toast.error("Không thể tải chi tiết vai trò");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRole();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center py-10">
                <Spin />
            </div>
        );
    }

    if (!role) {
        return <p className="text-center text-gray-500">Không tìm thấy vai trò</p>;
    }

    const categories = {
        EMPLOYEE: { label: "Quản lý nhân sự", icon: <TeamOutlined />, color: "blue" },
        DEPARTMENT: { label: "Quản lý phòng ban", icon: <ApartmentOutlined />, color: "green" },
        POSITION: { label: "Quản lý vị trí", icon: <ApartmentOutlined />, color: "cyan" },
        CONTRACT: { label: "Quản lý hợp đồng", icon: <FileTextOutlined />, color: "purple" },
        ALLOWANCE: { label: "Quản lý phụ cấp", icon: <DollarOutlined />, color: "orange" },
        PAYROLL: { label: "Quản lý bảng lương", icon: <DollarOutlined />, color: "volcano" },
        PERFORMANCE_REVIEW: { label: "Quản lý đánh giá hiệu suất", icon: <LineChartOutlined />, color: "red" },
        REQUITAL: { label: "Quản lý khen thưởng & kỷ luật", icon: <TrophyOutlined />, color: "gold" },
        USER: { label: "Quản lý tài khoản", icon: <UserOutlined />, color: "magenta" },
        ROLE: { label: "Quản lý vai trò", icon: <SafetyOutlined />, color: "lime" },
        OTHER: { label: "Quyền khác", icon: <FileTextOutlined />, color: "gray" },
    };

    const rolePerms = Array.isArray(role.permissions) ? role.permissions : [];

    const renderPermCards = (allPerms) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allPerms.map((perm) => {
                const hasPerm = rolePerms.includes(perm);
                return (
                    <Card
                        key={perm}
                        size="small"
                        className={`border rounded-lg shadow-sm transition ${
                            hasPerm ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
                        }`}
                    >
                        <p className={`font-semibold ${hasPerm ? "text-green-700" : "text-gray-500"}`}>
                            {perm}
                        </p>
                        <p className="text-gray-600 text-sm">
                            {hasPerm ? "Được cấp quyền" : "Chưa có quyền"}
                        </p>
                    </Card>
                );
            })}
        </div>
    );

    return (
        <div className="bg-white rounded-xl shadow p-6 m-5">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold">{role.name}</h2>
                    <p className="text-gray-500">Chi tiết vai trò và quyền hạn</p>
                    <div className="flex items-center gap-2 mt-2">
                        <Tag color="blue">Tổng quyền (được cấp): {rolePerms.length}</Tag>
                    </div>
                </div>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} className="flex items-center">
                    Quay lại
                </Button>
            </div>

            {Object.keys(ALL_PERMISSIONS).map((key) => {
                const allPerms = ALL_PERMISSIONS[key];
                const activeCount = allPerms.filter((p) => rolePerms.includes(p)).length;
                const category = categories[key] || { label: key, icon: <FileTextOutlined />, color: "default" };

                if (!allPerms || allPerms.length === 0) return null;

                return (
                    <div key={key} className="mb-6">
                        <Divider orientation="left" orientationMargin={0}>
                            <span className="mr-2">{category.icon}</span>
                            {category.label} <Tag color={category.color}>{activeCount}</Tag>
                        </Divider>
                        {renderPermCards(allPerms)}
                    </div>
                );
            })}
        </div>
    );
};

export default RoleDetail;