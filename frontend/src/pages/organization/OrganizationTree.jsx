import React, { useEffect, useState, useCallback } from "react";
import {
    Card,
    Button,
    Space,
    Typography,
    Modal,
    Form,
    Input,
    Select,
    Popconfirm,
    Tooltip,
    Tag,
    Avatar,
    Spin,
    Alert,
    Row,
    Col,
    Statistic,
    Divider
} from "antd";
import {
    ApartmentOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    BankOutlined,
    CrownOutlined,
    UserOutlined,
    ExpandAltOutlined,
    CompressOutlined,
    ReloadOutlined,
    SettingOutlined,
    TeamOutlined,
    MinusCircleOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";

const { Title, Text } = Typography;
const { Option } = Select;

const OrganizationTree = () => {
    const [orgData, setOrgData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedNode, setSelectedNode] = useState(null);
    const [showNodePopup, setShowNodePopup] = useState(false);
    const [employeesByPosition, setEmployeesByPosition] = useState({});
    
    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState("add"); // "add", "edit", "move", "bulk-add"
    const [form] = Form.useForm();
    const [bulkForm] = Form.useForm();
    
    // Statistics
    const [statistics, setStatistics] = useState({
        totalNodes: 0,
        directors: 0,
        departments: 0,
        positions: 0
    });

    // Fetch organization tree data
    const fetchOrganizationTree = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axios.get("http://localhost:8080/api/organization");
            const data = response.data || [];
            setOrgData(data);
            
            // Calculate statistics
            const stats = {
                totalNodes: data.length,
                directors: data.filter(node => node.type === 'DIRECTOR').length,
                departments: data.filter(node => node.type === 'DEPARTMENT').length,
                positions: data.filter(node => node.type === 'POSITION').length
            };
            setStatistics(stats);
            
            // Fetch employees for each position
            await fetchEmployeesForPositions(data);
            
        } catch (error) {
            console.error("Error fetching organization tree:", error);
            toast.error("Không thể tải cây tổ chức");
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch employees for all positions
    const fetchEmployeesForPositions = async (orgData) => {
        const positions = orgData.filter(node => node.type === 'POSITION');
        const employeeData = {};
        
        try {
            const promises = positions.map(async (position) => {
                try {
                    const response = await axios.get(`http://localhost:8080/api/employees/by-position/${position.id}`);
                    employeeData[position.id] = response.data || [];
                } catch (error) {
                    console.error(`Error fetching employees for position ${position.id}:`, error);
                    employeeData[position.id] = [];
                }
            });
            
            await Promise.all(promises);
            setEmployeesByPosition(employeeData);
        } catch (error) {
            console.error("Error fetching employees for positions:", error);
        }
    };

    useEffect(() => {
        fetchOrganizationTree();
    }, [fetchOrganizationTree]);

    // Build organization structure
    const buildOrganizationStructure = () => {
        const directors = orgData.filter(node => node.type === 'DIRECTOR');
        const departments = orgData.filter(node => node.type === 'DEPARTMENT');
        const positions = orgData.filter(node => node.type === 'POSITION');

        // Group positions by department
        const departmentGroups = departments.map(dept => ({
            department: dept,
            positions: positions.filter(pos => pos.parentId === dept.id)
        }));

        return {
            directors,
            departmentGroups
        };
    };

    const { directors, departmentGroups } = buildOrganizationStructure();

    // Render node component
    const renderNode = (node, size = "default") => {
        const getNodeIcon = (type) => {
            switch (type) {
                case 'DIRECTOR':
                    return <UserOutlined style={{ color: '#ff4d4f' }} />;
                case 'DEPARTMENT':
                    return <BankOutlined style={{ color: '#1890ff' }} />;
                case 'POSITION':
                    return <CrownOutlined style={{ color: '#52c41a' }} />;
                default:
                    return <ApartmentOutlined />;
            }
        };

        const getNodeColor = (type) => {
            switch (type) {
                case 'DIRECTOR':
                    return '#ff4d4f';
                case 'DEPARTMENT':
                    return '#1890ff';
                case 'POSITION':
                    return '#52c41a';
                default:
                    return '#8c8c8c';
            }
        };

        const getTypeText = (type) => {
            switch (type) {
                case 'DIRECTOR':
                    return 'Giám đốc';
                case 'DEPARTMENT':
                    return 'Phòng ban';
                case 'POSITION':
                    return 'Vị trí';
                default:
                    return type;
            }
        };

        const cardStyle = {
            borderRadius: '8px',
            border: `1px solid ${getNodeColor(node.type)}`,
            background: node.type === 'DIRECTOR' ? '#fff2f0' : 
                       node.type === 'DEPARTMENT' ? '#f0f9ff' : '#f6ffed',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            minHeight: size === "large" ? '70px' : '50px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '6px'
        };

        const cardClassName = `organization-node-card ${
            node.type === 'DIRECTOR' ? 'director-card' : 
            node.type === 'DEPARTMENT' ? 'department-card' : 'position-card'
        } ${selectedNode?.id === node.id ? 'selected' : ''} ${
            size === "large" ? 'compact-large' : 'compact'
        }`;

        return (
            <Card
                style={cardStyle}
                className={cardClassName}
                hoverable
                onClick={() => {
                    setSelectedNode(node);
                    setShowNodePopup(true);
                }}
            >
                <div className="compact-node-content">
                    <div className="compact-node-text">
                        <div 
                            className={`compact-node-name ${size === "large" ? 'large' : ''}`}
                            title={node.name}
                        >
                            {node.name.length > 20 ? `${node.name.substring(0, 20)}...` : node.name}
                        </div>
                        <Tag 
                            color={getNodeColor(node.type)} 
                            size="small"
                            className="compact-node-tag"
                        >
                            {getTypeText(node.type)}
                        </Tag>
                        {node.code && (
                            <Typography.Text 
                                code 
                                className="compact-node-code"
                                title={node.code}
                            >
                                {node.code}
                            </Typography.Text>
                        )}
                    </div>
                </div>
                
                {/* Action buttons - show on hover */}
                <div className="node-actions" style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    opacity: 0,
                    transition: 'opacity 0.3s ease'
                }}>
                    <Space size="small">
                        <Tooltip title="Thêm node con">
                            <Button
                                size="small"
                                type="text"
                                icon={<PlusOutlined />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddChild(node);
                                }}
                            />
                        </Tooltip>
                        <Tooltip title="Sửa">
                            <Button
                                size="small"
                                type="text"
                                icon={<EditOutlined />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleEdit(node);
                                }}
                            />
                        </Tooltip>
                        <Tooltip title="Di chuyển">
                            <Button
                                size="small"
                                type="text"
                                icon={<ExpandAltOutlined />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleMove(node);
                                }}
                            />
                        </Tooltip>
                        <Popconfirm
                            title="Bạn có chắc muốn xóa node này?"
                            description="Chỉ có thể xóa node không có con"
                            onConfirm={(e) => {
                                e.stopPropagation();
                                handleDelete(node.id);
                            }}
                            okText="Xóa"
                            cancelText="Hủy"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Tooltip title="Xóa">
                                <Button
                                    size="small"
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </Tooltip>
                        </Popconfirm>
                    </Space>
                </div>
            </Card>
        );
    };

    // Modal handlers
    const handleAddRoot = () => {
        setModalMode("add");
        setSelectedNode(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleBulkAdd = () => {
        setModalMode("bulk-add");
        setSelectedNode(null);
        bulkForm.resetFields();
        // Set default with one position
        bulkForm.setFieldsValue({
            positions: [{ name: '', code: '' }]
        });
        setIsModalOpen(true);
    };

    const handleAddChild = (parentNode) => {
        setModalMode("add");
        setSelectedNode(parentNode);
        form.resetFields();
        form.setFieldsValue({ parentId: parentNode.id });
        setIsModalOpen(true);
    };

    const handleEdit = (node) => {
        setModalMode("edit");
        setSelectedNode(node);
        form.setFieldsValue({
            name: node.name,
            code: node.code,
            type: node.type,
            parentId: node.parentId
        });
        setIsModalOpen(true);
    };

    const handleMove = (node) => {
        setModalMode("move");
        setSelectedNode(node);
        form.resetFields();
        form.setFieldsValue({ 
            currentParent: node.parentId || "Root",
            newParentId: node.parentId 
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (nodeId) => {
        try {
            await axios.delete(`http://localhost:8080/api/organization/${nodeId}`);
            toast.success("Xóa node thành công");
            fetchOrganizationTree();
        } catch (error) {
            console.error("Error deleting node:", error);
            toast.error("Không thể xóa node. Có thể node này có con.");
        }
    };

    // Form submission
    const handleSubmit = async (values) => {
        try {
            if (modalMode === "add") {
                const payload = {
                    name: values.name,
                    code: values.code,
                    type: values.type,
                    parentId: values.parentId || null
                };
                await axios.post("http://localhost:8080/api/organization", payload);
                toast.success("Thêm node thành công");
            } else if (modalMode === "edit") {
                const payload = {
                    name: values.name,
                    code: values.code
                };
                await axios.put(`http://localhost:8080/api/organization/${selectedNode.id}`, payload);
                toast.success("Cập nhật node thành công");
            } else if (modalMode === "move") {
                const payload = {
                    newParentId: values.newParentId || null
                };
                await axios.post(`http://localhost:8080/api/organization/${selectedNode.id}/move`, payload);
                toast.success("Di chuyển node thành công");
            }
            
            setIsModalOpen(false);
            fetchOrganizationTree();
        } catch (error) {
            console.error("Error submitting form:", error);
            toast.error("Có lỗi xảy ra khi thực hiện thao tác");
        }
    };

    const handleBulkSubmit = async (values) => {
        try {
            const payload = {
                departmentName: values.departmentName,
                departmentCode: values.departmentCode,
                parentId: values.parentId || null,
                positions: values.positions || []
            };
            
            await axios.post("http://localhost:8080/api/organization/department-with-positions", payload);
            toast.success("Tạo phòng ban và vị trí thành công");
            setIsModalOpen(false);
            fetchOrganizationTree();
        } catch (error) {
            console.error("Error creating department with positions:", error);
            toast.error("Có lỗi xảy ra khi tạo phòng ban và vị trí");
        }
    };

    return (
        <div style={{ 
            background: '#f5f7fa', 
            minHeight: '100vh',
            padding: '20px',
            maxWidth: '100vw',
            overflowX: 'hidden'
        }}>
            <div style={{ 
                maxWidth: '1400px', 
                margin: '0 auto',
                width: '100%',
                padding: '0 8px'
            }}>
                {/* Header */}
                <Card 
                    style={{ 
                        marginBottom: '24px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        background: '#ffffff',
                        border: '1px solid #e8e8e8'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <Title level={1} style={{ margin: 0, color: '#1a202c' }}>
                                🏗️ Sơ đồ tổ chức
                            </Title>
                            <Text type="secondary" style={{ fontSize: '16px' }}>
                                Quản lý cấu trúc tổ chức dạng cây phân cấp
                            </Text>
                        </div>
                        <Space>
                            <Button 
                                icon={<ReloadOutlined />}
                                onClick={fetchOrganizationTree}
                                loading={loading}
                            >
                                Làm mới
                            </Button>
                            <Button 
                                icon={<TeamOutlined />}
                                className="bulk-add-button"
                                onClick={handleBulkAdd}
                            >
                                Tạo phòng ban + vị trí
                            </Button>
                            <Button 
                                icon={<PlusOutlined />}
                                type="primary"
                                onClick={handleAddRoot}
                            >
                                Thêm node gốc
                            </Button>
                        </Space>
                    </div>

                    {/* Controls */}
                    <div style={{ 
                        background: '#fafafa',
                        border: '1px solid #e8e8e8',
                        borderRadius: '8px',
                        padding: '16px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <SettingOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                <Typography.Text strong>Sơ đồ tổ chức</Typography.Text>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Statistics */}
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24} sm={6}>
                        <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                            <Statistic
                                title="Tổng số node"
                                value={statistics.totalNodes}
                                prefix={<ApartmentOutlined style={{ color: '#1890ff' }} />}
                                valueStyle={{ color: '#1890ff' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                            <Statistic
                                title="Giám đốc"
                                value={statistics.directors}
                                prefix={<UserOutlined style={{ color: '#ff4d4f' }} />}
                                valueStyle={{ color: '#ff4d4f' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                            <Statistic
                                title="Phòng ban"
                                value={statistics.departments}
                                prefix={<BankOutlined style={{ color: '#1890ff' }} />}
                                valueStyle={{ color: '#1890ff' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                            <Statistic
                                title="Vị trí"
                                value={statistics.positions}
                                prefix={<CrownOutlined style={{ color: '#52c41a' }} />}
                                valueStyle={{ color: '#52c41a' }}
                            />
                        </Card>
                    </Col>
                </Row>

                {/* Organization Chart Display */}
                <Card 
                    style={{ 
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        background: '#ffffff',
                        border: '1px solid #e8e8e8',
                        minHeight: '600px'
                    }}
                >
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '60px 0' }}>
                            <Spin size="large" />
                            <div style={{ marginTop: '16px' }}>
                                <Typography.Text type="secondary">Đang tải sơ đồ tổ chức...</Typography.Text>
                            </div>
                        </div>
                    ) : orgData.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 0' }}>
                            <ApartmentOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                            <div>
                                <Typography.Text type="secondary" style={{ fontSize: '16px' }}>
                                    Chưa có sơ đồ tổ chức
                                </Typography.Text>
                                <br />
                                <Button 
                                    type="primary" 
                                    icon={<PlusOutlined />}
                                    onClick={handleAddRoot}
                                    style={{ marginTop: '16px' }}
                                >
                                    Tạo node đầu tiên
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div style={{ padding: '24px', overflowX: 'auto' }}>
                            {/* Directors Row - Center */}
                            {directors.length > 0 && (
                                <div style={{ marginBottom: '40px' }}>
                                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                        <Typography.Title level={4} style={{ color: '#ff4d4f', margin: 0 }}>
                                            Ban Giám Đốc
                                        </Typography.Title>
                                    </div>
                                    <Row gutter={[16, 16]} justify="center">
                                        {directors.map(director => (
                                            <Col key={director.id} xs={24} sm={12} md={8} lg={6}>
                                                {renderNode(director, "large")}
                                            </Col>
                                        ))}
                                    </Row>
                                </div>
                            )}

                            {/* Connecting Line */}
                            {directors.length > 0 && departmentGroups.length > 0 && (
                                <div style={{ 
                                    textAlign: 'center', 
                                    marginBottom: '40px',
                                    position: 'relative'
                                }}>
                                    <div style={{
                                        width: '2px',
                                        height: '30px',
                                        background: '#d9d9d9',
                                        margin: '0 auto',
                                        position: 'relative'
                                    }}>
                                        <div 
                                            style={{
                                                position: 'absolute',
                                                bottom: 0,
                                                left: '50%',
                                                transform: 'translateX(-50%)',
                                                width: `${Math.min(departmentGroups.length * 300, window.innerWidth - 100)}px`,
                                                height: '2px'
                                            }} 
                                            className="org-horizontal-connecting-line" 
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Departments and Positions*/}
                            {departmentGroups.length > 0 && (
                                <div>
                                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                        <Typography.Title level={4} style={{ color: '#1890ff', margin: 0 }}>
                                            Các Phòng Ban
                                        </Typography.Title>
                                    </div>
                                    
                                    {/* Horizontal scrollable container */}
                                    <div className="org-horizontal-scroll">
                                        <div className="org-departments-flex">
                                            {departmentGroups.map(group => (
                                                <div 
                                                    key={group.department.id} 
                                                    className="org-department-item"
                                                >
                                                    <div className="department-column">
                                                        {/* Department */}
                                                        <div style={{ marginBottom: '12px' }}>
                                                            {renderNode(group.department)}
                                                        </div>
                                                        
                                                        {/* Connecting line to positions */}
                                                        {group.positions.length > 0 && (
                                                            <div style={{
                                                                width: '2px',
                                                                height: '15px',
                                                                background: '#d9d9d9',
                                                                margin: '0 auto 12px auto'
                                                            }} />
                                                        )}
                                                        
                                                        {/* Positions */}
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                            {group.positions.length > 0 ? (
                                                                group.positions.map(position => (
                                                                    <div key={position.id}>
                                                                        {renderNode(position)}
                                                                        {/* Employee list for this position */}
                                                                        {employeesByPosition[position.id] && employeesByPosition[position.id].length > 0 && (
                                                                            <div className="position-employee-list">
                                                                                <Typography.Text className="employee-list-header">
                                                                                    Nhân viên ({employeesByPosition[position.id].length}):
                                                                                </Typography.Text>
                                                                                <div style={{ 
                                                                                    display: 'flex', 
                                                                                    flexDirection: 'column', 
                                                                                    gap: '1px' 
                                                                                }}>
                                                                                    {employeesByPosition[position.id].slice(0, 3).map((employee, index) => (
                                                                                        <Typography.Text 
                                                                                            key={employee.id}
                                                                                            className="employee-list-item"
                                                                                            title={employee.name}
                                                                                        >
                                                                                            • {employee.name}
                                                                                        </Typography.Text>
                                                                                    ))}
                                                                                    {employeesByPosition[position.id].length > 3 && (
                                                                                        <Typography.Text className="employee-list-more">
                                                                                            +{employeesByPosition[position.id].length - 3} khác...
                                                                                        </Typography.Text>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div style={{ 
                                                                    textAlign: 'center', 
                                                                    padding: '15px',
                                                                    color: '#8c8c8c',
                                                                    fontStyle: 'italic',
                                                                    fontSize: '12px'
                                                                }}>
                                                                    Chưa có vị trí
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Empty state for departments */}
                            {departmentGroups.length === 0 && directors.length > 0 && (
                                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                    <BankOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                                    <div>
                                        <Typography.Text type="secondary" style={{ fontSize: '16px' }}>
                                            Chưa có phòng ban nào
                                        </Typography.Text>
                                        <br />
                                        <Button 
                                            type="primary" 
                                            icon={<PlusOutlined />}
                                            onClick={handleAddRoot}
                                            style={{ marginTop: '16px' }}
                                        >
                                            Thêm phòng ban
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </Card>

                {/* Node Detail Popup */}
                <Modal
                    title={
                        <Space>
                            <Avatar 
                                size={32}
                                icon={selectedNode ? (
                                    selectedNode.type === 'DIRECTOR' ? <UserOutlined /> :
                                    selectedNode.type === 'DEPARTMENT' ? <BankOutlined /> :
                                    <CrownOutlined />
                                ) : <TeamOutlined />}
                                style={{ 
                                    backgroundColor: selectedNode ? (
                                        selectedNode.type === 'DIRECTOR' ? '#ff4d4f' :
                                        selectedNode.type === 'DEPARTMENT' ? '#1890ff' :
                                        '#52c41a'
                                    ) : '#1890ff'
                                }}
                            />
                            <div>
                                <Typography.Text strong style={{ fontSize: '16px' }}>
                                    {selectedNode?.name}
                                </Typography.Text>
                                <br />
                                <Tag 
                                    color={
                                        selectedNode?.type === 'DIRECTOR' ? 'red' : 
                                        selectedNode?.type === 'DEPARTMENT' ? 'blue' : 'green'
                                    }
                                    size="small"
                                >
                                    {selectedNode?.type === 'DIRECTOR' ? 'Giám đốc' : 
                                     selectedNode?.type === 'DEPARTMENT' ? 'Phòng ban' : 'Vị trí'}
                                </Tag>
                            </div>
                        </Space>
                    }
                    open={showNodePopup}
                    onCancel={() => setShowNodePopup(false)}
                    footer={[
                        <Button key="close" onClick={() => setShowNodePopup(false)}>
                            Đóng
                        </Button>,
                        <Button 
                            key="edit" 
                            type="primary" 
                            icon={<EditOutlined />}
                            onClick={() => {
                                setShowNodePopup(false);
                                handleEdit(selectedNode);
                            }}
                        >
                            Chỉnh sửa
                        </Button>
                    ]}
                    width={600}
                >
                    {selectedNode && (
                        <div style={{ padding: '16px 0' }}>
                            <Row gutter={[24, 16]}>
                                <Col span={12}>
                                    <div style={{ marginBottom: '16px' }}>
                                        <Typography.Text strong style={{ color: '#1f2937', fontSize: '14px' }}>
                                            Thông tin cơ bản
                                        </Typography.Text>
                                        <div style={{ 
                                            background: '#fafafa', 
                                            padding: '12px', 
                                            borderRadius: '6px',
                                            marginTop: '8px'
                                        }}>
                                            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                                <div>
                                                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                                        Tên:
                                                    </Typography.Text>
                                                    <br />
                                                    <Typography.Text strong>{selectedNode.name}</Typography.Text>
                                                </div>
                                                <div>
                                                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                                        Mã:
                                                    </Typography.Text>
                                                    <br />
                                                    <Typography.Text code>{selectedNode.code}</Typography.Text>
                                                </div>
                                                <div>
                                                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                                        Trạng thái:
                                                    </Typography.Text>
                                                    <br />
                                                    <Tag color={selectedNode.status === 'ACTIVE' ? 'green' : 'red'}>
                                                        {selectedNode.status === 'ACTIVE' ? 'Hoạt động' : 'Không hoạt động'}
                                                    </Tag>
                                                </div>
                                            </Space>
                                        </div>
                                    </div>
                                </Col>
                                <Col span={12}>
                                    <div style={{ marginBottom: '16px' }}>
                                        <Typography.Text strong style={{ color: '#1f2937', fontSize: '14px' }}>
                                            Cấu trúc tổ chức
                                        </Typography.Text>
                                        <div style={{ 
                                            background: '#fafafa', 
                                            padding: '12px', 
                                            borderRadius: '6px',
                                            marginTop: '8px'
                                        }}>
                                            <Space direction="vertical" size="small" style={{ width: '100%' }}>
                                                <div>
                                                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                                        Đường dẫn:
                                                    </Typography.Text>
                                                    <br />
                                                    <Typography.Text code style={{ fontSize: '11px' }}>
                                                        {selectedNode.path}
                                                    </Typography.Text>
                                                </div>
                                                <div>
                                                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                                        Cấp độ:
                                                    </Typography.Text>
                                                    <br />
                                                    <Tag color="purple">
                                                        Cấp {(selectedNode.ancestors?.length || 0) + 1}
                                                    </Tag>
                                                </div>
                                                <div>
                                                    <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                                        Thuộc về:
                                                    </Typography.Text>
                                                    <br />
                                                    <Typography.Text>
                                                        {selectedNode.parentId ? 
                                                            orgData.find(n => n.id === selectedNode.parentId)?.name || "Không xác định" :
                                                            "Node gốc"
                                                        }
                                                    </Typography.Text>
                                                </div>
                                            </Space>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                            
                            <Divider style={{ margin: '16px 0' }} />
                            
                            <div>
                                <Typography.Text strong style={{ color: '#1f2937', fontSize: '14px' }}>
                                    Thông tin thời gian
                                </Typography.Text>
                                <div style={{ 
                                    background: '#fafafa', 
                                    padding: '12px', 
                                    borderRadius: '6px',
                                    marginTop: '8px'
                                }}>
                                    <Row gutter={16}>
                                        <Col span={12}>
                                            <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                                Ngày tạo:
                                            </Typography.Text>
                                            <br />
                                            <Typography.Text>
                                                {selectedNode.createdAt ? 
                                                    new Date(selectedNode.createdAt).toLocaleString('vi-VN') : 
                                                    "Không có thông tin"
                                                }
                                            </Typography.Text>
                                        </Col>
                                        <Col span={12}>
                                            <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                                                Cập nhật lần cuối:
                                            </Typography.Text>
                                            <br />
                                            <Typography.Text>
                                                {selectedNode.updatedAt ? 
                                                    new Date(selectedNode.updatedAt).toLocaleString('vi-VN') : 
                                                    "Không có thông tin"
                                                }
                                            </Typography.Text>
                                        </Col>
                                    </Row>
                                </div>
                            </div>

                            {/* Employee list for positions */}
                            {selectedNode.type === 'POSITION' && employeesByPosition[selectedNode.id] && (
                                <>
                                    <Divider style={{ margin: '16px 0' }} />
                                    <div>
                                        <Typography.Text strong style={{ color: '#1f2937', fontSize: '14px' }}>
                                            Danh sách nhân viên ({employeesByPosition[selectedNode.id].length})
                                        </Typography.Text>
                                        <div className="employee-popup-list">
                                            {employeesByPosition[selectedNode.id].length > 0 ? (
                                                <div className="employee-list-container">
                                                    {employeesByPosition[selectedNode.id].map((employee) => (
                                                        <div key={employee.id} className="employee-detail-card">
                                                            <Avatar size="small" icon={<UserOutlined />} />
                                                            <div className="employee-detail-info">
                                                                <div className="employee-detail-name">
                                                                    {employee.name}
                                                                </div>
                                                                <div className="employee-detail-email">
                                                                    {employee.email || 'Chưa có email'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="employee-list-empty">
                                                    Chưa có nhân viên nào ở vị trí này
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </Modal>
            </div>

            {/* Modal for Add/Edit/Move/Bulk Add */}
            <Modal
                title={
                    modalMode === "add" ? "Thêm node mới" :
                    modalMode === "edit" ? "Sửa thông tin node" :
                    modalMode === "move" ? "Di chuyển node" :
                    "Tạo phòng ban với nhiều vị trí"
                }
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={() => {
                    if (modalMode === "bulk-add") {
                        bulkForm.submit();
                    } else {
                        form.submit();
                    }
                }}
                okText={
                    modalMode === "add" ? "Thêm" :
                    modalMode === "edit" ? "Cập nhật" :
                    modalMode === "move" ? "Di chuyển" :
                    "Tạo phòng ban"
                }
                cancelText="Hủy"
                width={modalMode === "bulk-add" ? 800 : 600}
                className={modalMode === "bulk-add" ? "bulk-add-modal" : ""}
            >
                {modalMode === "bulk-add" ? (
                    <Form
                        form={bulkForm}
                        layout="vertical"
                        onFinish={handleBulkSubmit}
                    >
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item
                                    name="departmentName"
                                    label="Tên phòng ban"
                                    rules={[{ required: true, message: 'Vui lòng nhập tên phòng ban!' }]}
                                >
                                    <Input placeholder="Nhập tên phòng ban" />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item
                                    name="departmentCode"
                                    label="Mã phòng ban"
                                    rules={[{ required: true, message: 'Vui lòng nhập mã phòng ban!' }]}
                                >
                                    <Input placeholder="Nhập mã phòng ban" />
                                </Form.Item>
                            </Col>
                        </Row>

                        <Form.Item
                            name="parentId"
                            label="Thuộc về (tùy chọn)"
                        >
                            <Select
                                placeholder="Chọn node cha (để trống nếu là phòng ban độc lập)"
                                allowClear
                            >
                                {orgData
                                    .filter(node => node.type === 'DIRECTOR' || node.type === 'DEPARTMENT')
                                    .map(node => (
                                        <Option key={node.id} value={node.id}>
                                            {node.name} ({node.type === 'DIRECTOR' ? 'Giám đốc' : 'Phòng ban'})
                                        </Option>
                                    ))
                                }
                            </Select>
                        </Form.Item>

                        <Divider orientation="left" className="form-section-divider">
                            <Space>
                                <CrownOutlined style={{ color: '#52c41a' }} />
                                <Typography.Text strong>Các vị trí trong phòng ban</Typography.Text>
                            </Space>
                        </Divider>

                        <Form.List name="positions">
                            {(fields, { add, remove }) => (
                                <>
                                    {fields.map(({ key, name, ...restField }) => (
                                        <Card 
                                            key={key}
                                            size="small"
                                            className="position-card"
                                            style={{ 
                                                marginBottom: 16,
                                                background: '#f6ffed',
                                                border: '1px solid #b7eb8f'
                                            }}
                                            title={
                                                <Space>
                                                    <div className="position-counter">
                                                        {name + 1}
                                                    </div>
                                                    <CrownOutlined style={{ color: '#52c41a' }} />
                                                    <span>Vị trí {name + 1}</span>
                                                </Space>
                                            }
                                            extra={
                                                fields.length > 1 ? (
                                                    <Tooltip title="Xóa vị trí này">
                                                        <Button
                                                            type="text"
                                                            danger
                                                            icon={<MinusCircleOutlined />}
                                                            onClick={() => remove(name)}
                                                        >
                                                            Xóa
                                                        </Button>
                                                    </Tooltip>
                                                ) : null
                                            }
                                        >
                                            <Row gutter={16}>
                                                <Col span={12}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'name']}
                                                        label="Tên vị trí"
                                                        rules={[{ required: true, message: 'Vui lòng nhập tên vị trí!' }]}
                                                    >
                                                        <Input placeholder="Nhập tên vị trí" />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={12}>
                                                    <Form.Item
                                                        {...restField}
                                                        name={[name, 'code']}
                                                        label="Mã vị trí"
                                                        rules={[{ required: true, message: 'Vui lòng nhập mã vị trí!' }]}
                                                    >
                                                        <Input placeholder="Nhập mã vị trí" />
                                                    </Form.Item>
                                                </Col>
                                            </Row>
                                        </Card>
                                    ))}
                                    <Form.Item>
                                        <Button
                                            type="dashed"
                                            onClick={() => add()}
                                            block
                                            icon={<PlusOutlined />}
                                            className="add-position-btn"
                                            style={{ 
                                                borderColor: '#52c41a',
                                                color: '#52c41a'
                                            }}
                                        >
                                            Thêm vị trí mới
                                        </Button>
                                    </Form.Item>
                                </>
                            )}
                        </Form.List>
                    </Form>
                ) : (
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSubmit}
                    >
                    {modalMode === "move" ? (
                        <>
                            <Form.Item label="Node hiện tại">
                                <Input value={selectedNode?.name} disabled />
                            </Form.Item>
                            <Form.Item label="Parent hiện tại">
                                <Input 
                                    value={
                                        selectedNode?.parentId ? 
                                        orgData.find(n => n.id === selectedNode.parentId)?.name || "Không tìm thấy" :
                                        "Root"
                                    } 
                                    disabled 
                                />
                            </Form.Item>
                            <Form.Item
                                name="newParentId"
                                label="Parent mới"
                                rules={[{ required: false }]}
                            >
                                <Select
                                    placeholder="Chọn parent mới (để trống nếu muốn chuyển về root)"
                                    allowClear
                                >
                                    {orgData
                                        .filter(node => node.id !== selectedNode?.id) // Không cho chọn chính nó
                                        .map(node => (
                                            <Option key={node.id} value={node.id}>
                                                {node.name} ({node.type})
                                            </Option>
                                        ))
                                    }
                                </Select>
                            </Form.Item>
                        </>
                    ) : (
                        <>
                            <Form.Item
                                name="name"
                                label="Tên"
                                rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}
                            >
                                <Input placeholder="Nhập tên node" />
                            </Form.Item>
                            
                            <Form.Item
                                name="code"
                                label="Mã"
                                rules={[{ required: true, message: 'Vui lòng nhập mã!' }]}
                            >
                                <Input placeholder="Nhập mã node" />
                            </Form.Item>

                            {modalMode === "add" && (
                                <>
                                    <Form.Item
                                        name="type"
                                        label="Loại"
                                        rules={[{ required: true, message: 'Vui lòng chọn loại!' }]}
                                    >
                                        <Select placeholder="Chọn loại node">
                                            <Option value="DIRECTOR">Giám đốc</Option>
                                            <Option value="DEPARTMENT">Phòng ban</Option>
                                            <Option value="POSITION">Vị trí</Option>
                                        </Select>
                                    </Form.Item>

                                    <Form.Item
                                        name="parentId"
                                        label="Node cha"
                                    >
                                        <Select
                                            placeholder="Chọn node cha (để trống nếu là root)"
                                            allowClear
                                        >
                                            {orgData.map(node => (
                                                <Option key={node.id} value={node.id}>
                                                    {node.name} ({node.type})
                                                </Option>
                                            ))}
                                        </Select>
                                    </Form.Item>
                                </>
                            )}
                        </>
                    )}
                </Form>
                )}
            </Modal>
        </div>
    );
};

export default OrganizationTree;