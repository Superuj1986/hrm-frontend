import React, { useEffect, useState } from "react";
import {
    Table, 
    Button, 
    Space, 
    Popconfirm, 
    Input, 
    Card, 
    Row, 
    Col, 
    Typography, 
    Statistic, 
    Avatar, 
    Tag, 
    Tooltip, 
    Divider 
} from "antd";
import {
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
    PlusOutlined,
    EyeOutlined,
    CrownOutlined,
    TeamOutlined,
    UserOutlined,
    SettingOutlined,
    FilterOutlined,
    SafetyOutlined,
    KeyOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import RoleFormModal from "../../components/RoleFormModal.jsx";
const { Search } = Input;
const { Title, Text } = Typography;

const RoleList = () => {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRole, setSelectedRole] = useState(null); // lưu role đang sửa
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const navigate = useNavigate();

    const getRoleColor = (roleName) => {
        const name = roleName?.toLowerCase() || "";
        if (name.includes("admin")) return "red";
        if (name.includes("manager")) return "blue";
        if (name.includes("hr")) return "green";
        if (name.includes("employee")) return "default";
        return "purple";
    };

    const getRoleIcon = (roleName) => {
        const name = roleName?.toLowerCase() || "";
        if (name.includes("admin")) return <CrownOutlined />;
        if (name.includes("manager")) return <TeamOutlined />;
        if (name.includes("hr")) return <UserOutlined />;
        return <SettingOutlined />;
    };

    const getPermissionColor = (count) => {
        if (count >= 10) return "success";
        if (count >= 5) return "warning";
        return "default";
    };

    const fetchRoles = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api/roles");
            setRoles(res.data || []);
        } catch (error) {
            toast.error("Không thể tải danh sách vai trò");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoles();
    }, []);

    const handleSearch = async (value) => {
        try {
            if (!value || value.trim() === "") {
                fetchRoles();
                return;
            }
            const res = await axios.get(
                `http://localhost:8080/api/roles/search?q=${value}`
            );
            setRoles(res.data);
        } catch {
            toast.error("Không thể tìm kiếm vai trò");
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/roles/${id}`);
            setRoles((prev) => prev.filter((r) => r.id !== id));
            toast.success("Xóa vai trò thành công");
        } catch {
            toast.error("Không thể xóa vai trò");
        }
    };

    const handleAdd = () => {
        setSelectedRole(null);
        setIsModalOpen(true);
    };

    const handleEdit = (id) => {
        const role = roles.find((r) => r.id === id);
        setSelectedRole(role);
        setIsModalOpen(true);
    };

    const handleSaved = (saved) => {
        if (selectedRole) {

            setRoles((prev) =>
                prev.map((r) => (r.id === saved.id ? saved : r))
            );
        } else {

            setRoles((prev) => [...prev, saved]);
        }
    };

    const rowSelection = {
        selectedRowKeys,
        onChange: (newSelectedRowKeys) => {
            setSelectedRowKeys(newSelectedRowKeys);
        },
    };

    const totalRoles = roles.length;
    const totalHR = roles.filter((r) => r.name === "HR_MANAGER").length;
    const totalAdmin = roles.filter((r) => r.name === "ADMIN").length;

    const columns = [
        {
            title: "Vai trò",
            dataIndex: "name",
            key: "name",
            render: (name) => (
                <Space>
                    <Avatar 
                        size="small" 
                        icon={getRoleIcon(name)}
                        style={{ backgroundColor: '#1890ff' }}
                    />
                    <div>
                        <Text strong>{String(name || "")}</Text>
                        <br />
                        <Tag 
                            color={getRoleColor(name)}
                            icon={getRoleIcon(name)}
                            style={{ fontSize: '11px' }}
                        >
                            {String(name || "")}
                        </Tag>
                    </div>
                </Space>
            ),
        },
        {
            title: "Số quyền",
            dataIndex: "permissions",
            key: "permissions",
            render: (perms) => {
                const count = perms?.length || 0;
                return (
                    <Space>
                        <KeyOutlined style={{ color: '#1890ff' }} />
                        <Tag color={getPermissionColor(count)}>
                            {String(count)} quyền
                        </Tag>
                    </Space>
                );
            },
        },
        {
            title: "Mô tả",
            dataIndex: "description",
            key: "description",
            render: (description) => (
                <Space>
                    <SafetyOutlined style={{ color: '#8c8c8c' }} />
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                        {String(description || "Không có mô tả")}
                    </Text>
                </Space>
            ),
        },
        {
            title: "Hành động",
            key: "action",
            fixed: "right",
            width: 120,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            type="default"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => navigate(`/chi-tiet-vai-tro/${record.id}`)}
                        />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEdit(record.id)}
                        />
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <Popconfirm
                            title="Bạn có chắc muốn xóa?"
                            onConfirm={() => handleDelete(record.id)}
                            okText="Xóa"
                            cancelText="Hủy"
                        >
                            <Button danger size="small" icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ 
            background: '#f5f7fa', 
            minHeight: '100vh', 
            padding: '24px',
            maxWidth: '100vw',
            overflowX: 'hidden'
        }}>
            <div style={{ 
                maxWidth: '1400px', 
                margin: '0 auto',
                width: '100%',
                padding: '0 8px'
            }}>
                {}
                <div style={{ marginBottom: '24px' }}>
                    <Title level={2} style={{ margin: 0, color: '#1f2937' }}>
                        <CrownOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
                        Quản lý Vai trò
                    </Title>
                    <Text type="secondary" style={{ fontSize: '16px' }}>
                        Quản lý vai trò và phân quyền hệ thống
                    </Text>
                </div>

                <Card 
                    style={{ 
                        borderRadius: '12px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        border: '1px solid #e8e8e8'
                    }}
                >
                    {}
                    <div style={{ marginBottom: '24px' }}>
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            marginBottom: '20px'
                        }}>
                            <div>
                                <Title level={3} style={{ margin: 0, color: '#1f2937' }}>
                                    <SettingOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                    Danh sách vai trò
                                </Title>
                                <Text type="secondary">
                                    Quản lý và phân quyền vai trò người dùng
                                </Text>
                            </div>
                            <Button 
                                icon={<PlusOutlined />} 
                                onClick={handleAdd}
                                size="large"
                            >
                                Thêm vai trò
                            </Button>
                        </div>

                        {}
                        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                            <Col xs={24} sm={12} md={8}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Tổng vai trò"
                                        value={totalRoles}
                                        prefix={<SettingOutlined style={{ color: '#1890ff' }} />}
                                        valueStyle={{ color: '#1890ff' }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={8}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="HR Manager"
                                        value={totalHR}
                                        prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
                                        valueStyle={{ color: '#52c41a' }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={8}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Admin"
                                        value={totalAdmin}
                                        prefix={<CrownOutlined style={{ color: '#faad14' }} />}
                                        valueStyle={{ color: '#faad14' }}
                                    />
                                </Card>
                            </Col>
                        </Row>

                        {}
                        <Card style={{ marginBottom: '20px', borderRadius: '8px' }}>
                            <Row gutter={[16, 16]}>
                                <Col xs={24} sm={12} md={12}>
                                    <Space direction="vertical" style={{ width: '100%' }}>
                                        <Text strong>Tìm kiếm vai trò:</Text>
                                        <Search
                                            placeholder="Nhập tên vai trò"
                                            allowClear
                                            enterButton={<SearchOutlined />}
                                            onSearch={handleSearch}
                                            style={{ width: '100%' }}
                                        />
                                    </Space>
                                </Col>
                            </Row>
                        </Card>

                        {}
                        <Table
                            rowSelection={rowSelection}
                            columns={columns}
                            dataSource={roles}
                            rowKey="id"
                            bordered
                            pagination={{
                                pageSize: 10,
                                showQuickJumper: true,
                                showTotal: (total, range) => 
                                    `${range[0]}-${range[1]} của ${total} vai trò`,
                                pageSizeOptions: ['5', '10', '20', '50'],
                                showSizeChanger: true,
                                size: 'default'
                            }}
                            loading={loading}
                            style={{ borderRadius: '8px' }}
                            scroll={{ x: 1000 }}
                        />
                    </div>
                </Card>

                <RoleFormModal
                    open={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    roleData={selectedRole}
                    onSaved={handleSaved}
                />
            </div>
        </div>
    );
};

export default RoleList;