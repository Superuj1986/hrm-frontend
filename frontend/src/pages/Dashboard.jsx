import React, { useState, useEffect } from "react";
import { 
    Card, 
    Row, 
    Col, 
    Statistic, 
    Table, 
    Typography, 
    Avatar, 
    Tag, 
    Space, 
    Button,
    Badge,
    Divider,
    Spin,
    Alert
} from "antd";
import { Pie, Column } from "@ant-design/plots";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import {
    UserOutlined,
    TeamOutlined,
    FileTextOutlined,
    TrophyOutlined,
    CalendarOutlined,
    DollarOutlined,
    BarChartOutlined,
    PieChartOutlined,
    ClockCircleOutlined,
    ExclamationCircleOutlined,
    CheckCircleOutlined,
    StarOutlined,
    BankOutlined
} from "@ant-design/icons";
import axios from "axios";

const { Title, Paragraph, Text } = Typography;

const Dashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const [dashboardSummary, setDashboardSummary] = useState(null);
    const [employeeDistribution, setEmployeeDistribution] = useState([]);
    const [expiringContracts, setExpiringContracts] = useState([]);
    const [top3Employees, setTop3Employees] = useState([]);
    const [top3Departments, setTop3Departments] = useState([]);
    
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [chartsLoading, setChartsLoading] = useState(true);

    useEffect(() => {
        const loadSummaryData = async () => {
            try {
                setSummaryLoading(true);
                const summaryRes = await axios.get('http://localhost:8080/api/dashboard/summary');
                setDashboardSummary(summaryRes.data);
            } catch (err) {
                console.error('Error loading summary:', err);
            } finally {
                setSummaryLoading(false);
            }
        };

        const loadChartsData = async () => {
            try {
                setChartsLoading(true);
                const [
                    employeesRes,
                    contractsRes,
                    topEmployeesRes,
                    topDepartmentsRes
                ] = await Promise.all([
                    axios.get('http://localhost:8080/api/employees'),
                    axios.get('http://localhost:8080/api/dashboard/expiring-contracts'),
                    axios.get('http://localhost:8080/api/kpi-report/employee-top5/all-time'),
                    axios.get('http://localhost:8080/api/kpi-report/department-top5/all-time')
                ]);
                
                const employees = employeesRes.data || [];
                
                const departmentCount = {};
                const departmentNames = {};
                
                employees.forEach(employee => {
                    let deptId = null;
                    let deptName = null;
                    
                    if (employee.department && employee.department.id && employee.department.name) {
                        deptId = employee.department.id;
                        deptName = employee.department.name;
                    } else if (employee.departmentId && employee.departmentName) {
                        deptId = employee.departmentId;
                        deptName = employee.departmentName;
                    } else if (employee.department && employee.departmentId) {
                        deptId = employee.departmentId;
                        deptName = employee.department.name || employee.departmentName;
                    }
                    
                    if (deptId && deptName) {
                        departmentCount[deptId] = (departmentCount[deptId] || 0) + 1;
                        departmentNames[deptId] = deptName;
                    } else {
                        departmentCount['no-department'] = (departmentCount['no-department'] || 0) + 1;
                        departmentNames['no-department'] = 'Chưa phân phòng ban';
                    }
                });

                Object.keys(departmentCount).forEach(key => {
                    departmentCount[key] = parseInt(departmentCount[key]) || 0;
                });
                
                const distribution = Object.entries(departmentCount).map(([deptId, count]) => ({
                    name: departmentNames[deptId] || deptId,
                    count: parseInt(count) || 0
                })).filter(item => item.count > 0);

                setEmployeeDistribution(distribution);
                setExpiringContracts(contractsRes.data);
                
                const top3EmployeesData = (topEmployeesRes.data || []).slice(0, 3).map(emp => ({
                    id: emp.employeeId,
                    name: emp.employeeName || emp.employeeId,
                    averageScore: emp.totalScore
                }));
                
                const top3DepartmentsData = (topDepartmentsRes.data || []).slice(0, 3).map(dept => ({
                    id: dept.departmentId,
                    name: dept.departmentName || dept.departmentId,
                    averageScore: dept.totalScore
                }));
                
                setTop3Employees(top3EmployeesData);
                setTop3Departments(top3DepartmentsData);
            } catch (err) {
                console.error('Error loading charts data:', err);
            } finally {
                setChartsLoading(false);
            }
        };

        loadSummaryData();

        setTimeout(() => {
            loadChartsData();
        }, 100);
        
        setLoading(false);
    }, []);

    const pieConfig = {
        data: employeeDistribution.length > 0 ? employeeDistribution : [{ name: "Không có dữ liệu", count: 1 }],
        angleField: "count",
        colorField: "name",
        radius: 0.9,
        label: {
            text: (d) => {
                const percent = d.percent;
                if (isNaN(percent) || !isFinite(percent)) {
                    return `${d.name}: ${d.count} người`;
                }
                return `${d.name}: ${(percent * 100).toFixed(1)}%`;
            },
            position: "outside",
        },
        legend: {
            position: "bottom",
        },
        interactions: [
            {
                type: 'element-active',
            },
        ],
    };


    if (loading) {
        return (
            <div style={{ background: '#f5f7fa', minHeight: '100vh', padding: '24px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Spin size="large" />
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ background: '#f5f7fa', minHeight: '100vh', padding: '24px' }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    <Alert
                        message="Lỗi tải dữ liệu"
                        description={error}
                        type="error"
                        showIcon
                        action={
                            <Button size="small" onClick={() => window.location.reload()}>
                                Thử lại
                            </Button>
                        }
                    />
                </div>
            </div>
        );
    }

    return (
        <div style={{ background: '#f5f7fa', minHeight: '100vh', padding: '24px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '24px' }}>
                    <Title level={2} style={{ margin: 0, color: '#1f2937' }}>
                        <BarChartOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
                        Bảng điều khiển
                    </Title>
                    <Text type="secondary" style={{ fontSize: '16px' }}>
                        Theo dõi và quản lý dữ liệu hệ thống
                    </Text>
                </div>

                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24} sm={12} md={6}>
                        <Card 
                            style={{ 
                                borderRadius: '12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #e8e8e8',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                            hoverable
                            onClick={() => navigate("/nhan-vien")}
                        >
                            {summaryLoading ? (
                                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                    <Spin size="small" />
                                    <div style={{ marginTop: '8px' }}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            Đang tải...
                                        </Text>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <Statistic
                                        title="Tổng nhân viên"
                                        value={dashboardSummary?.totalEmployees || 0}
                                        prefix={<UserOutlined style={{ color: '#1890ff' }} />}
                                        valueStyle={{ color: '#1890ff' }}
                                    />
                                    <div style={{ marginTop: '8px' }}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            <UserOutlined style={{ marginRight: '4px' }} />
                                            Xem chi tiết →
                                        </Text>
                                    </div>
                                </>
                            )}
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Card 
                            style={{ 
                                borderRadius: '12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #e8e8e8',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                            hoverable
                            onClick={() => navigate("/phong-ban")}
                        >
                            {summaryLoading ? (
                                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                    <Spin size="small" />
                                    <div style={{ marginTop: '8px' }}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            Đang tải...
                                        </Text>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <Statistic
                                        title="Tổng phòng ban"
                                        value={dashboardSummary?.totalDepartments || 0}
                                        prefix={<BankOutlined style={{ color: '#52c41a' }} />}
                                        valueStyle={{ color: '#52c41a' }}
                                    />
                                    <div style={{ marginTop: '8px' }}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            <BankOutlined style={{ marginRight: '4px' }} />
                                            Xem chi tiết →
                                        </Text>
                                    </div>
                                </>
                            )}
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Card 
                            style={{ 
                                borderRadius: '12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #e8e8e8',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                            hoverable
                            onClick={() => navigate("/hop-dong")}
                        >
                            {summaryLoading ? (
                                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                    <Spin size="small" />
                                    <div style={{ marginTop: '8px' }}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            Đang tải...
                                        </Text>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <Statistic
                                        title="Tổng hợp đồng"
                                        value={dashboardSummary?.totalContracts || 0}
                                        prefix={<FileTextOutlined style={{ color: '#faad14' }} />}
                                        valueStyle={{ color: '#faad14' }}
                                    />
                                    <div style={{ marginTop: '8px' }}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            <FileTextOutlined style={{ marginRight: '4px' }} />
                                            Xem chi tiết →
                                        </Text>
                                    </div>
                                </>
                            )}
                        </Card>
                    </Col>
                </Row>

                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24} lg={12}>
                        <Card 
                            title={
                                <Space>
                                    <PieChartOutlined style={{ color: '#1890ff' }} />
                                    <span>Phân bổ nhân viên theo phòng ban</span>
                                </Space>
                            }
                            style={{ 
                                borderRadius: '12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #e8e8e8'
                            }}
                        >
                            {chartsLoading ? (
                                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                    <Spin />
                                    <div style={{ marginTop: '16px' }}>
                                        <Text type="secondary">Đang tải biểu đồ...</Text>
                                    </div>
                                </div>
                            ) : employeeDistribution.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                    <PieChartOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                                    <div>
                                        <Text type="secondary">Không có dữ liệu phân bổ nhân viên</Text>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ height: '300px' }}>
                                    <Pie {...pieConfig} />
                                </div>
                            )}
                        </Card>
                    </Col>
                </Row>

                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24}>
                        <Card 
                            title={
                                <Space>
                                    <CalendarOutlined style={{ color: '#ff4d4f' }} />
                                    <span>Hợp đồng sắp hết hạn</span>
                                </Space>
                            }
                            style={{ 
                                borderRadius: '12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #e8e8e8'
                            }}
                        >
                            <Table
                                rowKey={(record, index) => `contract-${record.contractId}-${index}`}
                                dataSource={expiringContracts}
                                columns={[
                                    { 
                                        title: "Nhân viên", 
                                        dataIndex: "employeeName", 
                                        key: "employeeName",
                                        render: (name) => (
                                            <Space>
                                                <Avatar size="small" icon={<UserOutlined />} />
                                                <Text>{String(name || "")}</Text>
                                            </Space>
                                        )
                                    },
                                    {
                                        title: "Ngày hết hạn",
                                        dataIndex: "endDate",
                                        key: "endDate",
                                        render: (d) => (
                                            <Space>
                                                <CalendarOutlined style={{ color: '#ff4d4f' }} />
                                                <Text>{dayjs(d).format("DD/MM/YYYY")}</Text>
                                            </Space>
                                        ),
                                    },
                                    {
                                        title: "Còn lại",
                                        dataIndex: "daysUntilExpiry",
                                        key: "daysUntilExpiry",
                                        render: (days) => (
                                            <Tag color={days <= 7 ? 'red' : days <= 15 ? 'orange' : 'green'}>
                                                {days} ngày
                                            </Tag>
                                        ),
                                    },
                                    {
                                        title: "Loại hợp đồng",
                                        dataIndex: "contractType",
                                        key: "contractType",
                                        render: (type) => (
                                            <Tag color="blue">{type}</Tag>
                                        ),
                                    },
                                ]}
                                pagination={false}
                                locale={{ emptyText: "Không có hợp đồng sắp hết hạn" }}
                            />
                        </Card>
                    </Col>
                </Row>

                {/* Top Performers */}
                <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                        <Card 
                            title={
                                <Space>
                                    <TrophyOutlined style={{ color: '#faad14' }} />
                                    <span>Top 3 nhân viên</span>
                                </Space>
                            }
                            style={{ 
                                borderRadius: '12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #e8e8e8'
                            }}
                        >
                            <Table
                                rowKey={(record, index) => `employee-${record.id}-${index}`}
                                dataSource={top3Employees}
                                columns={[
                                    { 
                                        title: "Nhân viên", 
                                        dataIndex: "name", 
                                        key: "name",
                                        render: (name, record, index) => (
                                            <Space>
                                                <Badge count={index + 1} style={{ backgroundColor: '#1890ff' }} />
                                                <Avatar size="small" icon={<UserOutlined />} />
                                                <Text strong>{String(name || "")}</Text>
                                            </Space>
                                        )
                                    },
                                    { 
                                        title: "Điểm KPI", 
                                        dataIndex: "averageScore", 
                                        key: "averageScore",
                                        render: (score) => (
                                            <Space>
                                                <StarOutlined style={{ color: '#faad14' }} />
                                                <Tag color="gold">{score ? Number(score).toFixed(2) : "N/A"}</Tag>
                                            </Space>
                                        )
                                    },
                                ]}
                                pagination={false}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} lg={12}>
                        <Card 
                            title={
                                <Space>
                                    <TeamOutlined style={{ color: '#52c41a' }} />
                                    <span>Top 3 phòng ban</span>
                                </Space>
                            }
                            style={{ 
                                borderRadius: '12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                border: '1px solid #e8e8e8'
                            }}
                        >
                            <Table
                                rowKey={(record, index) => `department-${record.id}-${index}`}
                                dataSource={top3Departments}
                                columns={[
                                    { 
                                        title: "Phòng ban", 
                                        dataIndex: "name", 
                                        key: "name",
                                        render: (name, record, index) => (
                                            <Space>
                                                <Badge count={index + 1} style={{ backgroundColor: '#52c41a' }} />
                                                <Avatar size="small" icon={<BankOutlined />} />
                                                <Text strong>{String(name || "")}</Text>
                                            </Space>
                                        )
                                    },
                                    { 
                                        title: "Điểm KPI", 
                                        dataIndex: "averageScore", 
                                        key: "averageScore",
                                        render: (score) => (
                                            <Space>
                                                <TrophyOutlined style={{ color: '#52c41a' }} />
                                                <Tag color="green">{score ? Number(score).toFixed(2) : "N/A"}</Tag>
                                            </Space>
                                        )
                                    },
                                ]}
                                pagination={false}
                            />
                        </Card>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default Dashboard;