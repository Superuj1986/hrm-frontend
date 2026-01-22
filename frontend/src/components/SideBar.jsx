import React, { useMemo, useContext } from "react";
import { Layout, Menu, Typography, Avatar, Space } from "antd";
import {
    TeamOutlined,
    FileTextOutlined,
    BankOutlined,
    BarChartOutlined,
    GiftOutlined,
    LogoutOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    UserOutlined,
    CrownOutlined,
    DollarOutlined,
    TrophyOutlined,
    PieChartOutlined,
    ApartmentOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import { MENU_PERMISSIONS } from "../constants/permissions.js";

const { Sider } = Layout;
const { Text } = Typography;

export default function SideBar({ collapsed, onCollapseChange }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, user } = useContext(AuthContext);

    // Helper function to check if user has required permission
    const hasPermission = (requiredPermission) => {
        if (!requiredPermission) return true; // No permission required
        if (!user) return false; // No user
        
        // Check in authorities array (actual structure from your log)
        const userPermissions = user.authorities || [];
        return userPermissions.includes(requiredPermission);
    };

    const items = [
        { 
            key: "/", 
            icon: <BarChartOutlined style={{ color: '#1890ff' }} />, 
            label: "Dashboard",
            requiredPermission: MENU_PERMISSIONS.DASHBOARD_VIEW
        },
        {
            key: "manage",
            icon: <TeamOutlined style={{ color: '#52c41a' }} />,
            label: "Quản lý",
            children: [
                { 
                    key: "/nhan-vien", 
                    icon: <UserOutlined style={{ color: '#1890ff' }} />, 
                    label: "Nhân viên",
                    requiredPermission: MENU_PERMISSIONS.EMPLOYEES_VIEW
                },
                // {
                //     key: "/phong-ban",
                //     icon: <BankOutlined style={{ color: '#52c41a' }} />,
                //     label: "Phòng ban"
                // },
                { 
                    key: "/so-do-to-chuc", 
                    icon: <ApartmentOutlined style={{ color: '#722ed1' }} />, 
                    label: "Sơ đồ tổ chức",
                    requiredPermission: MENU_PERMISSIONS.ORGANIZATION_VIEW
                },
                { 
                    key: "/hop-dong", 
                    icon: <FileTextOutlined style={{ color: '#faad14' }} />, 
                    label: "Hợp đồng",
                    requiredPermission: MENU_PERMISSIONS.CONTRACTS_VIEW
                },
                { 
                    key: "/luong-phuc-loi", 
                    icon: <DollarOutlined style={{ color: '#52c41a' }} />, 
                    label: "Lương & Phúc lợi",
                    requiredPermission: MENU_PERMISSIONS.PAYROLL_VIEW
                },
                { 
                    key: "/hieu-suat-lam-viec", 
                    icon: <TrophyOutlined style={{ color: '#faad14' }} />, 
                    label: "Hiệu suất",
                    requiredPermission: MENU_PERMISSIONS.PERFORMANCE_VIEW
                },
                { 
                    key: "/thuong-ky-luat", 
                    icon: <GiftOutlined style={{ color: '#ff4d4f' }} />, 
                    label: "Thưởng & Kỷ luật",
                    requiredPermission: MENU_PERMISSIONS.REQUITAL_VIEW
                },
                { 
                    key: "/bao-cao-va-thong-ke", 
                    icon: <PieChartOutlined style={{ color: '#1890ff' }} />, 
                    label: "Báo cáo",
                    requiredPermission: MENU_PERMISSIONS.REPORTS_VIEW
                },
            ],
        },
        {
            key: "admin",
            icon: <CrownOutlined style={{ color: '#faad14' }} />,
            label: "Quản trị",
            requiredPermission: MENU_PERMISSIONS.ADMIN_ACCESS,
            children: [
                { 
                    key: "/nguoi-dung", 
                    icon: <UserOutlined style={{ color: '#1890ff' }} />, 
                    label: "Quản lý người dùng",
                    requiredPermission: MENU_PERMISSIONS.ADMIN_ACCESS
                },
                { 
                    key: "/vai-tro", 
                    icon: <CrownOutlined style={{ color: '#faad14' }} />, 
                    label: "Phân quyền",
                    requiredPermission: MENU_PERMISSIONS.ROLES_VIEW
                },
            ],
        },
        { 
            key: "/logout", 
            icon: <LogoutOutlined style={{ color: '#ff4d4f' }} />, 
            label: "Đăng xuất" 
        },
    ];

    // Filter menu items based on permissions
    const filterMenuItems = (items) => {
        return items.filter(item => {
            // Always show logout
            if (item.key === "/logout") return true;
            
            // Check permission for the item
            if (!hasPermission(item.requiredPermission)) return false;
            
            // If item has children, filter them recursively
            if (item.children) {
                const filteredChildren = filterMenuItems(item.children);
                // Only show parent if it has visible children
                if (filteredChildren.length === 0) return false;
                item.children = filteredChildren;
            }
            
            return true;
        });
    };

    const filteredItems = filterMenuItems([...items]);

    const onMenuClick = ({ key }) => {
        if (key === "manage" || key === "admin") return;
        if (key === "/logout") {
            logout();
        } else {
            navigate(key);
        }
    };

    const defaultOpenKeys = useMemo(() => {
        const p = location.pathname;
        if (
            p.startsWith("/nhan-vien") ||
            // p.startsWith("/phong-ban") ||
            p.startsWith("/so-do-to-chuc") ||
            p.startsWith("/hop-dong") ||
            p.startsWith("/luong-phuc-loi") ||
            p.startsWith("/hieu-suat-lam-viec") ||
            p.startsWith("/thuong-ky-luat") ||
            p.startsWith("/bao-cao-va-thong-ke")
        ) {
            return ["manage"];
        }
        if (p.startsWith("/roles") || p.startsWith("/logs")) return ["admin"];
        return [];
    }, [location.pathname]);

    return (
        <Sider
            collapsible
            collapsed={collapsed}
            trigger={null}
            width={240}
            collapsedWidth={80}
            style={{
                height: "100vh",
                background: "#ffffff",
                position: "fixed",
                top: 0,
                left: 0,
                display: "flex",
                flexDirection: "column",
                boxShadow: "2px 0 8px rgba(0,0,0,0.1)",
                borderRight: "1px solid #e8e8e8",
                transition: "all 0.3s ease",
                zIndex: 1000,
            }}
        >
            <div
                style={{
                    display: "flex",
                    justifyContent: collapsed ? "center" : "space-between",
                    alignItems: "center",
                    height: 64,
                    padding: "0 16px",
                    borderBottom: "1px solid #e8e8e8",
                    background: "#fafafa",
                    flexShrink: 0,
                }}
            >
                {!collapsed && (
                    <Space>
                        <Avatar 
                            size="small" 
                            icon={<BarChartOutlined />}
                            style={{ backgroundColor: '#1890ff' }}
                        />
                        <Text 
                            style={{ 
                                color: "#1f2937", 
                                fontWeight: "bold", 
                                fontSize: 18,
                                margin: 0
                            }}
                        >
                            HRM System
                        </Text>
                    </Space>
                )}
                <div
                    onClick={() => onCollapseChange && onCollapseChange(!collapsed)}
                    style={{ 
                        cursor: "pointer", 
                        color: "#6b7280",
                        padding: "8px",
                        borderRadius: "6px",
                        transition: "all 0.3s ease",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.backgroundColor = "rgba(59, 130, 246, 0.1)";
                        e.target.style.color = "#3b82f6";
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.backgroundColor = "transparent";
                        e.target.style.color = "#6b7280";
                    }}
                >
                    {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                </div>
            </div>

            <div
                style={{
                    flex: 1,
                    overflowY: "auto",
                    height: "calc(100vh - 64px)",
                    padding: "8px 0",
                }}
            >
                <Menu
                    theme="light"
                    mode="inline"
                    onClick={onMenuClick}
                    selectedKeys={[location.pathname]}
                    defaultOpenKeys={defaultOpenKeys}
                    items={filteredItems}
                    style={{
                        background: "transparent",
                        borderRight: 0,
                        fontSize: "14px",
                    }}
                    className="custom-sidebar-menu"
                />
            </div>
            {!collapsed && (
                <div
                    style={{
                        padding: "16px",
                        borderTop: "1px solid #e8e8e8",
                        background: "#fafafa",
                        flexShrink: 0,
                    }}
                >
                    <Text 
                        type="secondary" 
                        style={{ 
                            fontSize: "12px", 
                            color: "#6b7280",
                            textAlign: "center",
                            display: "block"
                        }}
                    >
                        © 2025 HRM System
                    </Text>
                </div>
            )}
        </Sider>
    );
}