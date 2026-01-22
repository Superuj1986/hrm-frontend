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
    Tag,
    Typography,
    Statistic,
    Avatar,
    Badge,
    Tooltip,
    Divider
} from "antd";
import {
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
    PlusOutlined,
    UserOutlined,
    CrownOutlined,
    EyeOutlined,
    TeamOutlined,
    CheckCircleOutlined,
    StopOutlined,
    FilterOutlined,
    MailOutlined,
    PhoneOutlined,
    CalendarOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import UserFormModal from "../../components/UserFormModal.jsx";
const { Search } = Input;
const { Title, Text } = Typography;

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [roles, setRoles] = useState([]);
    const navigate = useNavigate();

    const getStatusColor = (status) => {
        return status === "ACTIVE" ? "success" : "error";
    };

    const getStatusText = (status) => {
        return status === "ACTIVE" ? "Hoạt động" : "Không hoạt động";
    };

    const getStatusIcon = (status) => {
        return status === "ACTIVE" ? <CheckCircleOutlined /> : <StopOutlined />;
    };

    const getRoleColor = (roleName) => {
        const name = roleName?.toLowerCase() || "";
        if (name.includes("admin")) return "red";
        if (name.includes("manager")) return "blue";
        if (name.includes("hr")) return "green";
        return "default";
    };

    const fetchList = async () => {
        try {
            const userRes = await axios.get("http://localhost:8080/api/users");
            setUsers(userRes.data);
        } catch (error) {
            toast.error("Không thể tải danh sách người dùng");
        } finally {
            setLoading(false);
        }
    };

    const fetchRoles = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api/roles");
            setRoles(res.data);
        } catch {
            toast.error("Không thể tải danh sách vai trò");
        }
    };

    useEffect(() => {
        fetchList();
        fetchRoles();
    }, []);

    const handleSearch = async (value) => {
        try {
            if (!value || value.trim() === "") {
                await fetchList();
                return;
            }
            const res = await axios.get(
                `http://localhost:8080/api/users/search?q=${value}`
            );
            setUsers(res.data);
        } catch {
            toast.error("Không thể tìm kiếm người dùng");
        }
    };

    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.status === "ACTIVE").length;
    const inactiveUsers = users.filter((u) => u.status === "INACTIVE").length;
    const adminUsers = users.filter((u) =>
        u.roles?.some((r) => r?.name?.toLowerCase().includes("admin"))
    ).length;

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/users/${id}`);
            setUsers((prev) => prev.filter((u) => u.id !== id));
            toast.success("Xóa người dùng thành công");
        } catch {
            toast.error("Không thể xóa người dùng");
        }
    };

    const handleBulkDelete = async () => {
        try {
            await axios.post("http://localhost:8080/api/users/bulk-delete", {
                ids: selectedRowKeys,
            });
            setUsers((prev) => prev.filter((u) => !selectedRowKeys.includes(u.id)));
            setSelectedRowKeys([]);
            toast.success("Xóa người dùng thành công");
        } catch {
            toast.error("Không thể xóa người dùng");
        }
    };

    const rowSelection = {
        selectedRowKeys,
        onChange: (newSelectedRowKeys) => {
            setSelectedRowKeys(newSelectedRowKeys);
        },
    };

    const columns = [
        {
            title: "Người dùng",
            dataIndex: "username",
            key: "username",
            render: (username, record) => (
                <Space>
                    <Avatar 
                        size="small" 
                        icon={<UserOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                    />
                    <div>
                        <Text strong>{String(username || "")}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            {String(record.email || "")}
                        </Text>
                    </div>
                </Space>
            ),
        },
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
            render: (email) => (
                <Space>
                    <MailOutlined style={{ color: '#1890ff' }} />
                    <Text>{String(email || "")}</Text>
                </Space>
            ),
        },
        {
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            render: (status) => (
                <Tag 
                    color={getStatusColor(status)}
                    icon={getStatusIcon(status)}
                >
                    {getStatusText(status)}
                </Tag>
            ),
        },
        {
            title: "Vai trò",
            dataIndex: "roles",
            key: "roles",
            render: (roles) => (
                <Space wrap>
                    {roles
                        ?.filter((r) => r !== null)
                        .map((r) => (
                            <Tag 
                                key={r.id} 
                                color={getRoleColor(r.name)}
                                icon={<CrownOutlined />}
                            >
                                {String(r.name || "")} ({r.permissions?.length || 0} quyền)
                            </Tag>
                        ))}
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
                            onClick={() => navigate(`/chi-tiet-nguoi-dung/${record.id}`)}
                        />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => {
                                setEditingUser(record);
                                setOpenModal(true);
                            }}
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
                        <UserOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
                        Quản lý Người dùng
                    </Title>
                    <Text type="secondary" style={{ fontSize: '16px' }}>
                        Quản lý tài khoản người dùng và phân quyền hệ thống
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
                                    <TeamOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                    Danh sách người dùng
                                </Title>
                                <Text type="secondary">
                                    Quản lý và theo dõi tài khoản người dùng hệ thống
                                </Text>
                            </div>
                            <Button 
                                icon={<PlusOutlined />} 
                                onClick={() => {
                                    setEditingUser(null);
                                    setOpenModal(true);
                                }}
                                size="large"
                            >
                                Thêm người dùng
                            </Button>
                        </div>

                        {}
                        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                            <Col xs={24} sm={12} md={6}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Tổng người dùng"
                                        value={totalUsers}
                                        prefix={<UserOutlined style={{ color: '#1890ff' }} />}
                                        valueStyle={{ color: '#1890ff' }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Hoạt động"
                                        value={activeUsers}
                                        prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                                        valueStyle={{ color: '#52c41a' }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Không hoạt động"
                                        value={inactiveUsers}
                                        prefix={<StopOutlined style={{ color: '#ff4d4f' }} />}
                                        valueStyle={{ color: '#ff4d4f' }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Admin"
                                        value={adminUsers}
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
                                        <Text strong>Tìm kiếm người dùng:</Text>
                                        <Search
                                            placeholder="Nhập tên đăng nhập hoặc email"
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
                        <div style={{ marginBottom: '20px' }}>
                            <Button
                                danger
                                disabled={selectedRowKeys.length === 0}
                                onClick={handleBulkDelete}
                                size="large"
                            >
                                Xóa đã chọn ({selectedRowKeys.length})
                            </Button>
                        </div>

                        {}
                        <Table
                            rowSelection={rowSelection}
                            columns={columns}
                            dataSource={users}
                            rowKey="id"
                            bordered
                            pagination={{
                                pageSize: 10,
                                showQuickJumper: true,
                                showTotal: (total, range) => 
                                    `${range[0]}-${range[1]} của ${total} người dùng`,
                                pageSizeOptions: ['5', '10', '20', '50'],
                                showSizeChanger: true,
                                size: 'default'
                            }}
                            loading={loading}
                            style={{ borderRadius: '8px' }}
                            scroll={{ x: 1200 }}
                        />
                    </div>
                </Card>

                {openModal && (
                    <UserFormModal
                        open={openModal}
                        onClose={() => setOpenModal(false)}
                        userData={editingUser}
                        onSaved={fetchList}
                        roles={roles}
                    />
                )}
            </div>
        </div>
    );
};

export default UserList;