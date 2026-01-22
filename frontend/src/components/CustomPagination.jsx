
import React from 'react';
import { Pagination, Select, Space, Typography } from 'antd';
const { Text } = Typography;
const { Option } = Select;

const CustomPagination = ({ 
    current, 
    total, 
    pageSize, 
    onChange, 
    onShowSizeChange,
    showSizeChanger = true,
    showQuickJumper = true,
    pageSizeOptions = ['5', '10', '20', '50'],
    showTotal = true,
    itemName = "mục"
}) => {
    const start = (current - 1) * pageSize + 1;
    const end = Math.min(current * pageSize, total);
    
    return (
        <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            padding: '16px 0',
            borderTop: '1px solid #f0f0f0',
            marginTop: '16px'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {showTotal && (
                    <Text type="secondary">
                        {start}-{end} của {total} {itemName}
                    </Text>
                )}
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {showSizeChanger && (
                    <Space>
                        <Text type="secondary">Hiển thị:</Text>
                        <Select
                            value={pageSize}
                            onChange={onShowSizeChange}
                            style={{ width: 80 }}
                            size="small"
                        >
                            {pageSizeOptions.map(size => (
                                <Option key={size} value={parseInt(size)}>
                                    {size}
                                </Option>
                            ))}
                        </Select>
                        <Text type="secondary">/ trang</Text>
                    </Space>
                )}
                
                <Pagination
                    current={current}
                    total={total}
                    pageSize={pageSize}
                    onChange={onChange}
                    showQuickJumper={showQuickJumper}
                    showSizeChanger={false}
                    size="small"
                    showLessItems
                />
            </div>
        </div>
    );
};

export default CustomPagination;
