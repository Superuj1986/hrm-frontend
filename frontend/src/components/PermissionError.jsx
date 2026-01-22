import React from 'react';
import { Button, Result } from 'antd';
import { LockOutlined, ArrowLeftOutlined } from '@ant-design/icons';

const PermissionError = ({ requiredPermission, onGoBack }) => {
    return (
        <div className="permission-error flex items-center justify-center min-h-[400px] p-8">
            <Result
                icon={<LockOutlined className="text-red-500" style={{ fontSize: '64px' }} />}
                title={
                    <div className="text-xl font-semibold text-gray-800 mb-2">
                        Không có quyền truy cập
                    </div>
                }
                subTitle={
                    <div className="text-gray-600 max-w-md mx-auto">
                        <p className="mb-2">
                            Bạn cần quyền "{requiredPermission}" để truy cập tính năng này.
                        </p>
                        <p>
                            Vui lòng liên hệ quản trị viên để được cấp quyền.
                        </p>
                    </div>
                }
                extra={
                    onGoBack && (
                        <Button 
                            type="primary" 
                            icon={<ArrowLeftOutlined />}
                            onClick={onGoBack}
                            className="mt-4"
                        >
                            Quay lại
                        </Button>
                    )
                }
                className="bg-white rounded-lg shadow-sm border border-gray-200"
            />
        </div>
    );
};

export default PermissionError;