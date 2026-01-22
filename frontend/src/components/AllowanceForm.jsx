
import React from 'react';
import { Form, Input, DatePicker, Row, Col, Space } from 'antd';
import { BankOutlined, DollarOutlined } from '@ant-design/icons';
const AllowanceForm = ({ form, editing = null }) => {
    return (
        <Form
            form={form}
            layout="vertical"
            style={{ marginTop: '16px' }}
        >
            <Row gutter={16}>
                <Col span={12}>
                    <Form.Item
                        name="name"
                        label="Tên trợ cấp"
                        rules={[
                            { required: true, message: 'Vui lòng nhập tên trợ cấp' },
                            { min: 2, message: 'Tên trợ cấp phải có ít nhất 2 ký tự' }
                        ]}
                    >
                        <Input 
                            placeholder="Nhập tên trợ cấp"
                            prefix={<BankOutlined style={{ color: '#1890ff' }} />}
                        />
                    </Form.Item>
                </Col>
                <Col span={12}>
                    <Form.Item
                        name="amount"
                        label="Số tiền"
                        rules={[
                            { required: true, message: 'Vui lòng nhập số tiền' },
                            { 
                                validator: (_, value) => {
                                    if (!value) return Promise.resolve();
                                    const numValue = Number(value);
                                    if (isNaN(numValue) || numValue <= 0) {
                                        return Promise.reject(new Error('Số tiền phải lớn hơn 0'));
                                    }
                                    return Promise.resolve();
                                }
                            }
                        ]}
                    >
                        <Input 
                            type="number"
                            placeholder="Nhập số tiền"
                            prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                            suffix="VNĐ"
                        />
                    </Form.Item>
                </Col>
            </Row>
            
            <Row gutter={16}>
                <Col span={12}>
                    <Form.Item
                        name="effectiveFrom"
                        label="Hiệu lực từ"
                    >
                        <DatePicker 
                            style={{ width: '100%' }}
                            placeholder="Chọn ngày bắt đầu"
                            format="DD/MM/YYYY"
                        />
                    </Form.Item>
                </Col>
                <Col span={12}>
                    <Form.Item
                        name="effectiveTo"
                        label="Hiệu lực đến"
                    >
                        <DatePicker 
                            style={{ width: '100%' }}
                            placeholder="Chọn ngày kết thúc"
                            format="DD/MM/YYYY"
                        />
                    </Form.Item>
                </Col>
            </Row>
        </Form>
    );
};

export default AllowanceForm;
