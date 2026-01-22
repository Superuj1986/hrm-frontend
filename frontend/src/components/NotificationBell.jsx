import React, { useState, useEffect } from 'react';
import { Badge, Dropdown, List, Typography, Button, Empty, Spin, Avatar } from 'antd';
import { BellOutlined, CloseOutlined, InfoCircleOutlined, WarningOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import axios from 'axios';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';
import { useNotification } from '../context/NotificationContext';

dayjs.extend(relativeTime);
dayjs.locale('vi');

const { Text } = Typography;

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const { refreshTrigger } = useNotification();

    // Fetch notifications from API
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:8080/api/notifications');
            const notificationData = response.data || [];
            
            // Sort by timestamp descending (newest first)
            const sortedNotifications = notificationData.sort((a, b) => 
                new Date(b.timestamp) - new Date(a.timestamp)
            );
            setNotifications(sortedNotifications);
            
            // Count unread notifications
            const unread = sortedNotifications.filter(n => isNotificationUnread(n)).length;
            setUnreadCount(unread);
        } catch (error) {
            console.error('Error fetching notifications:', error);
            toast.error('Không thể tải thông báo');
        } finally {
            setLoading(false);
        }
    };

    // Mark notification as read
    const markAsRead = async (notificationId) => {
        try {
            await axios.put(`http://localhost:8080/api/notifications/${notificationId}/read`);
            setNotifications(prev => 
                prev.map(n => 
                    n.id === notificationId ? { ...n, isRead: true } : n // Back to isRead
                )
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    // Delete notification
    const deleteNotification = async (notificationId) => {
        try {
            await axios.delete(`http://localhost:8080/api/notifications/${notificationId}`);
            setNotifications(prev => prev.filter(n => n.id !== notificationId));
            setUnreadCount(prev => {
                const notification = notifications.find(n => n.id === notificationId);
                return notification && isNotificationUnread(notification) ? Math.max(0, prev - 1) : prev;
            });
            toast.success('Đã xóa thông báo');
        } catch (error) {
            console.error('Error deleting notification:', error);
            toast.error('Không thể xóa thông báo');
        }
    };

    // Get severity icon and color
    const getSeverityIcon = (severity) => {
        switch (severity?.toLowerCase()) {
            case 'info':
                return <InfoCircleOutlined style={{ color: '#1890ff' }} />;
            case 'warning':
                return <WarningOutlined style={{ color: '#faad14' }} />;
            case 'critical':
                return <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />;
            default:
                return <InfoCircleOutlined style={{ color: '#1890ff' }} />;
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity?.toLowerCase()) {
            case 'info':
                return '#e6f7ff';
            case 'warning':
                return '#fff7e6';
            case 'critical':
                return '#fff2f0';
            default:
                return '#e6f7ff';
        }
    };

    // Helper function to check if notification is read
    const isNotificationRead = (notification) => {
        const isReadValue = notification.isRead; // Back to isRead with JsonProperty annotation
        return isReadValue === true || isReadValue === 'true';
    };

    // Helper function to check if notification is unread  
    const isNotificationUnread = (notification) => {
        return !isNotificationRead(notification);
    };
    const formatEventType = (eventType) => {
        const eventMap = {
            'EMPLOYEE_CREATED': 'Nhân viên mới',
            'EMPLOYEE_UPDATED': 'Cập nhật nhân viên',
            'EMPLOYEE_DELETED': 'Xóa nhân viên',
            'CONTRACT_CREATED': 'Hợp đồng mới',
            'PAYROLL_PROCESSED': 'Xử lý lương',
            'PERFORMANCE_REVIEW': 'Đánh giá hiệu suất'
        };
        return eventMap[eventType] || eventType;
    };

    useEffect(() => {
        fetchNotifications();
        
        // Auto refresh every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        
        return () => clearInterval(interval);
    }, []);

    // Listen for refresh trigger from context
    useEffect(() => {
        if (refreshTrigger > 0) {
            fetchNotifications();
        }
    }, [refreshTrigger]);

    const notificationItems = (
        <div style={{ 
            width: 380, 
            maxHeight: 500, 
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            border: '1px solid #d9d9d9',
            display: 'flex',
            flexDirection: 'column'
        }}>
            {/* Fixed Header */}
            <div style={{ 
                padding: '12px 16px', 
                borderBottom: '1px solid #f0f0f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#ffffff',
                borderRadius: '8px 8px 0 0',
                flexShrink: 0
            }}>
                <Text strong>Thông báo ({notifications.length})</Text>
                <Button 
                    type="text" 
                    size="small"
                    onClick={() => setOpen(false)}
                    icon={<CloseOutlined />}
                />
            </div>
            
            {/* Scrollable Content */}
            <div style={{ 
                flex: 1,
                overflow: 'auto',
                maxHeight: '420px'
            }}>
                {loading ? (
                    <div style={{ padding: '20px', textAlign: 'center', backgroundColor: '#ffffff' }}>
                        <Spin />
                    </div>
                ) : notifications.length === 0 ? (
                    <div style={{ padding: '20px', backgroundColor: '#ffffff' }}>
                        <Empty 
                            description="Không có thông báo nào"
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                        />
                    </div>
                ) : (
                    <List
                        dataSource={notifications.slice(0, 20)} // Show up to 20 notifications
                        renderItem={(item) => (
                            <List.Item
                                style={{
                                    padding: '12px 16px',
                                    backgroundColor: isNotificationRead(item) ? '#ffffff' : '#f6ffed',
                                    borderBottom: '1px solid #f0f0f0',
                                    cursor: 'pointer',
                                    transition: 'background-color 0.3s',
                                    margin: 0
                                }}
                                onClick={() => isNotificationUnread(item) && markAsRead(item.id)}
                                actions={[
                                    <Button
                                        type="text"
                                        size="small"
                                        danger
                                        icon={<CloseOutlined />}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteNotification(item.id);
                                        }}
                                    />
                                ]}
                            >
                                <List.Item.Meta
                                    avatar={
                                        <Avatar 
                                            icon={getSeverityIcon(item.severity)}
                                            style={{ backgroundColor: 'transparent' }}
                                        />
                                    }
                                    title={
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text strong={isNotificationUnread(item)} style={{ fontSize: '13px' }}>
                                                {formatEventType(item.eventType)}
                                            </Text>
                                            <Text type="secondary" style={{ fontSize: '11px' }}>
                                                {dayjs(item.timestamp).fromNow()}
                                            </Text>
                                        </div>
                                    }
                                    description={
                                        <Text 
                                            style={{ 
                                                fontSize: '12px',
                                                color: isNotificationRead(item) ? '#8c8c8c' : '#262626'
                                            }}
                                        >
                                            {item.message}
                                        </Text>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                )}
            </div>
            
            {/* Fixed Footer */}
            {notifications.length > 20 && (
                <div style={{ 
                    padding: '8px 16px', 
                    textAlign: 'center',
                    borderTop: '1px solid #f0f0f0',
                    backgroundColor: '#ffffff',
                    borderRadius: '0 0 8px 8px',
                    flexShrink: 0
                }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                        Hiển thị 20 thông báo gần nhất
                    </Text>
                </div>
            )}
        </div>
    );

    return (
        <Dropdown
            overlay={notificationItems}
            trigger={['click']}
            open={open}
            onOpenChange={setOpen}
            placement="bottomRight"
            arrow
        >
            <div style={{ cursor: 'pointer', padding: '4px' }}>
                <Badge count={unreadCount} size="small" offset={[-2, 2]}>
                    <BellOutlined 
                        style={{ 
                            fontSize: '18px', 
                            color: unreadCount > 0 ? '#1890ff' : '#8c8c8c',
                            transition: 'color 0.3s'
                        }} 
                    />
                </Badge>
            </div>
        </Dropdown>
    );
};

export default NotificationBell;