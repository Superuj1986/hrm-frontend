import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Card, 
    Descriptions, 
    Tabs, 
    Table, 
    Typography, 
    Spin, 
    message, 
    Avatar, 
    Tag, 
    Row, 
    Col, 
    Statistic,
    Badge,
    Space,
    Divider,
    Button
} from "antd";
import {
    UserOutlined, 
    MailOutlined, 
    PhoneOutlined, 
    HomeOutlined, 
    CalendarOutlined,
    TeamOutlined,
    CrownOutlined,
    TrophyOutlined,
    ExclamationCircleOutlined,
    FileTextOutlined,
    AimOutlined,
    ArrowLeftOutlined
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
const { Title, Text } = Typography;
const { TabPane } = Tabs;

const EmployeeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [employeeDetail, setEmployeeDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(false);

    const handleGoBack = () => {
        navigate('/nhan-vien');
    };

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const res = await axios.get(`http://localhost:8080/api/employees/${id}`);
                setEmployeeDetail(res.data);
            } catch (err) {
                message.error("Không thể tải chi tiết nhân viên");
            } finally {
                setLoading(false);
            }
        };

        const fetchTasks = async () => {
            try {
                setTasksLoading(true);
                const res = await axios.get(`http://localhost:8080/api/kpi-assignment/detailed-assignment/${id}`);
                setTasks(res.data || []);
            } catch (err) {
                console.error("Không thể tải danh sách tác vụ:", err);
                setTasks([]);
            } finally {
                setTasksLoading(false);
            }
        };

        fetchDetail();
        fetchTasks();
    }, [id]);

    if (loading) return <Spin size="large" className="flex justify-center mt-10" />;

    if (!employeeDetail) return <p>Không tìm thấy nhân viên</p>;

    const { employee, contracts, rewards, disciplines } = employeeDetail;

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'active':
            case 'hoạt động':
                return 'green';
            case 'inactive':
            case 'không hoạt động':
                return 'red';
            case 'pending':
            case 'chờ duyệt':
                return 'orange';
            default:
                return 'blue';
        }
    };

    const contractColumns = [
        { 
            title: "Tên hợp đồng", 
            dataIndex: "name", 
            key: "name",
            render: (text) => <Text strong>{text}</Text>
        },
        { 
            title: "Loại", 
            dataIndex: "contractType", 
            key: "contractType",
            render: (type) => <Tag color="blue">{type}</Tag>
        },
        { 
            title: "Lương", 
            dataIndex: "salary", 
            key: "salary", 
            render: (s) => <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                {s?.toLocaleString("vi-VN")} đ
            </Text>
        },
        { 
            title: "Ngày bắt đầu", 
            dataIndex: "startDate", 
            key: "startDate", 
            render: (d) => d ? dayjs(d).format("DD/MM/YYYY") : "-" 
        },
        { 
            title: "Ngày kết thúc", 
            dataIndex: "endDate", 
            key: "endDate", 
            render: (d) => d ? dayjs(d).format("DD/MM/YYYY") : "-" 
        },
        { 
            title: "Trạng thái", 
            dataIndex: "status", 
            key: "status",
            render: (status) => <Tag color={getStatusColor(status)}>{status}</Tag>
        },
        { 
            title: "Ghi chú", 
            dataIndex: "notes", 
            key: "notes",
            render: (notes) => notes || "-"
        },
    ];

    const requitalColumns = [
        { 
            title: "Lý do", 
            dataIndex: "reason", 
            key: "reason",
            render: (text) => <Text strong>{text}</Text>
        },
        { 
            title: "Số tiền", 
            dataIndex: "amount", 
            key: "amount", 
            render: (a) => a ? (
                <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                    {a.toLocaleString("vi-VN")} đ
                </Text>
            ) : "-" 
        },
        { 
            title: "Ngày", 
            dataIndex: "date", 
            key: "date", 
            render: (d) => d ? dayjs(d).format("DD/MM/YYYY") : "-" 
        },
        { 
            title: "Kỳ", 
            dataIndex: "period", 
            key: "period",
            render: (period) => period ? <Tag color="purple">{period}</Tag> : "-"
        },
        { 
            title: "Ngày tạo", 
            dataIndex: "createdAt", 
            key: "createdAt", 
            render: (d) => d ? dayjs(d).format("DD/MM/YYYY") : "-" 
        },
    ];

    const taskColumns = [
        {
            title: "Tên tác vụ",
            key: "taskName",
            render: (_, record) => (
                <div>
                    <Text strong>{record.kpi?.name || 'Không xác định'}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                        {record.kpi?.type || '-'}
                    </Text>
                </div>
            ),
        },
        {
            title: "Mô tả",
            key: "description",
            render: (_, record) => (
                <Text ellipsis={{ tooltip: record.kpi?.description }}>
                    {record.kpi?.description || '-'}
                </Text>
            ),
        },
        {
            title: "Kỳ đánh giá",
            dataIndex: "period",
            key: "period",
            render: (period) => period ? <Tag color="blue">{period}</Tag> : "-"
        },
        {
            title: "Trọng số",
            dataIndex: "weight",
            key: "weight",
            render: (weight) => weight ? <Tag color="purple">{weight}%</Tag> : "-"
        },
        {
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            render: (status) => {
                const getStatusColor = (status) => {
                    switch (status?.toLowerCase()) {
                        case 'completed': return 'green';
                        case 'assigned': return 'blue';
                        case 'in_progress': return 'orange';
                        case 'pending': return 'default';
                        default: return 'default';
                    }
                };
                return <Tag color={getStatusColor(status)}>{status || 'Chưa xác định'}</Tag>;
            },
        },
        {
            title: "Ngày giao",
            dataIndex: "assignedAt",
            key: "assignedAt",
            render: (date) => date ? dayjs(date).format("DD/MM/YYYY HH:mm") : "-"
        },
        {
            title: "Đơn vị",
            key: "unit",
            render: (_, record) => record.kpi?.unit || "-"
        },
    ];

    return (
        <div style={{ 
            background: '#f5f7fa', 
            minHeight: '100vh',
            padding: '20px'
        }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                {/* Nút quay về */}
                <div style={{ marginBottom: '20px' }}>
                    <Button 
                        type="primary" 
                        icon={<ArrowLeftOutlined />}
                        onClick={handleGoBack}
                        size="large"
                        style={{
                            borderRadius: '8px',
                            boxShadow: '0 2px 8px rgba(24, 144, 255, 0.2)'
                        }}
                    >
                        Quay về danh sách nhân viên
                    </Button>
                </div>

                {/* Thông tin nhân viên */}
                <Card 
                    style={{ 
                        marginBottom: '24px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        background: '#ffffff',
                        border: '1px solid #e8e8e8'
                    }}
                >
                    <Row gutter={[24, 24]} align="middle">
                        <Col xs={24} sm={8} md={6}>
                            <div style={{ textAlign: 'center' }}>
                                <Avatar 
                                    size={120} 
                                    icon={<UserOutlined />}
                                    style={{ 
                                        background: '#1890ff',
                                        border: '3px solid #f0f0f0',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                                    }}
                                />
                                <div style={{ marginTop: '16px' }}>
                                    <Tag 
                                        color={getStatusColor(employee.status)} 
                                        style={{ fontSize: '14px', padding: '4px 12px' }}
                                    >
                                        {employee.status}
                                    </Tag>
                                </div>
                            </div>
                        </Col>
                        <Col xs={24} sm={16} md={18}>
                            <div>
                                <Title level={1} style={{ margin: 0, color: '#1a202c' }}>
                                    {employee.name}
                                </Title>
                                <Text type="secondary" style={{ fontSize: '18px' }}>
                                    {employee.positionName} • {employee.departmentName}
                                </Text>
                                
                                <Divider style={{ margin: '16px 0' }} />
                                
                                <Row gutter={[16, 16]}>
                                    <Col xs={24} sm={12} md={8}>
                                        <Space>
                                            <MailOutlined style={{ color: '#8c8c8c' }} />
                                            <Text strong>{employee.email}</Text>
                                        </Space>
                                    </Col>
                                    <Col xs={24} sm={12} md={8}>
                                        <Space>
                                            <PhoneOutlined style={{ color: '#8c8c8c' }} />
                                            <Text strong>{employee.phone}</Text>
                                        </Space>
                                    </Col>
                                    <Col xs={24} sm={12} md={8}>
                                        <Space>
                                            <CalendarOutlined style={{ color: '#8c8c8c' }} />
                                            <Text strong>
                                                {employee.dob ? dayjs(employee.dob).format("DD/MM/YYYY") : "-"}
                                            </Text>
                                        </Space>
                                    </Col>
                                    <Col xs={24} sm={12} md={8}>
                                        <Space>
                                            <HomeOutlined style={{ color: '#8c8c8c' }} />
                                            <Text strong>{employee.address}</Text>
                                        </Space>
                                    </Col>
                                    <Col xs={24} sm={12} md={8}>
                                        <Space>
                                            <TeamOutlined style={{ color: '#8c8c8c' }} />
                                            <Text strong>{employee.gender}</Text>
                                        </Space>
                                    </Col>
                                </Row>
                            </div>
                        </Col>
                    </Row>
                </Card>

                {}
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24} sm={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Hợp đồng</span>}
                                value={contracts?.length || 0}
                                valueStyle={{ color: '#1890ff' }}
                                prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Thưởng</span>}
                                value={rewards?.length || 0}
                                valueStyle={{ color: '#52c41a' }}
                                prefix={<TrophyOutlined style={{ color: '#52c41a' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Kỷ luật</span>}
                                value={disciplines?.length || 0}
                                valueStyle={{ color: '#fa8c16' }}
                                prefix={<ExclamationCircleOutlined style={{ color: '#fa8c16' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Tác vụ</span>}
                                value={tasks?.length || 0}
                                valueStyle={{ color: '#722ed1' }}
                                prefix={<AimOutlined style={{ color: '#722ed1' }} />}
                            />
                        </Card>
                    </Col>
                </Row>

                {}
                <Card 
                    style={{ 
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        background: '#ffffff',
                        border: '1px solid #e8e8e8'
                    }}
                >
                    <Tabs 
                        defaultActiveKey="1"
                        size="large"
                        tabBarStyle={{
                            backgroundColor: '#ffffff',
                            borderRadius: '8px 8px 0 0',
                            padding: '0 16px',
                            margin: 0
                        }}
                        style={{ 
                            marginTop: '16px',
                            backgroundColor: '#ffffff',
                            borderRadius: '8px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}
                        items={[
                            {
                                key: '1',
                                label: (
                                    <span>
                                        <FileTextOutlined style={{ marginRight: '8px' }} />
                                        Hợp đồng
                                        <Badge count={contracts?.length || 0} style={{ marginLeft: '8px' }} />
                                    </span>
                                ),
                                children: (
                                    <Table
                                        dataSource={contracts}
                                        columns={contractColumns}
                                        rowKey="id"
                                        pagination={false}
                                        bordered
                                        style={{ marginTop: '16px' }}
                                        rowClassName={(record, index) => 
                                            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
                                        }
                                    />
                                )
                            },
                            {
                                key: '2',
                                label: (
                                    <span>
                                        <TrophyOutlined style={{ marginRight: '8px' }} />
                                        Thưởng
                                        <Badge count={rewards?.length || 0} style={{ marginLeft: '8px' }} />
                                    </span>
                                ),
                                children: (
                                    <Table
                                        dataSource={rewards}
                                        columns={requitalColumns}
                                        rowKey="id"
                                        pagination={false}
                                        bordered
                                        style={{ marginTop: '16px' }}
                                        rowClassName={(record, index) => 
                                            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
                                        }
                                    />
                                )
                            },
                            {
                                key: '3',
                                label: (
                                    <span>
                                        <ExclamationCircleOutlined style={{ marginRight: '8px' }} />
                                        Kỷ luật
                                        <Badge count={disciplines?.length || 0} style={{ marginLeft: '8px' }} />
                                    </span>
                                ),
                                children: (
                                    <Table
                                        dataSource={disciplines}
                                        columns={requitalColumns}
                                        rowKey="id"
                                        pagination={false}
                                        bordered
                                        style={{ marginTop: '16px' }}
                                        rowClassName={(record, index) => 
                                            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
                                        }
                                    />
                                )
                            },
                            {
                                key: '4',
                                label: (
                                    <span>
                                        <AimOutlined style={{ marginRight: '8px' }} />
                                        Tác vụ KPI
                                        <Badge count={tasks?.length || 0} style={{ marginLeft: '8px' }} />
                                    </span>
                                ),
                                children: (
                                    <div>
                                        {tasksLoading ? (
                                            <div style={{ textAlign: 'center', padding: '50px' }}>
                                                <Spin size="large" />
                                                <div style={{ marginTop: '16px' }}>
                                                    <Text type="secondary">Đang tải danh sách tác vụ...</Text>
                                                </div>
                                            </div>
                                        ) : (
                                            <Table
                                                dataSource={tasks}
                                                columns={taskColumns}
                                                rowKey="assignmentId"
                                                pagination={{ pageSize: 10 }}
                                                bordered
                                                style={{ marginTop: '16px' }}
                                                rowClassName={(record, index) => 
                                                    index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
                                                }
                                                locale={{ emptyText: "Nhân viên chưa được giao tác vụ nào" }}
                                            />
                                        )}
                                    </div>
                                )
                            }
                        ]}
                    />
                </Card>
            </div>
        </div>
    );
};

export default EmployeeDetail;