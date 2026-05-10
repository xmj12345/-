import React, {useEffect, useState} from 'react';
import {Spin} from 'antd';
import Body from "@/components/body";
import {Upload, Button, Typography, Card, Form, Input, message} from 'antd';
import {UploadOutlined} from '@ant-design/icons';
import {createStyles} from 'antd-style';
import {
    getSystemConfigAppVersions,
    releaseSystemConfigAppVersion,
    releaseSystemConfigAppVersions,
    setSystemConfigAppVersion
} from "@/service/otherSetting/systemSetting";
import {getLoginToken} from "@/util/auth";

const {Title} = Typography;
const {Item} = Form;

const useStyles = createStyles(() => {
    return {
        container: {
            padding: '10px',
            height: "calc(100vh - 120px)",
            backgroundColor: "#fff"
        },
        uploadCard: {
            marginBottom: '15px',
            border: 'none',
            maxWidth: '600px', // 限制卡片宽度
        },
        uploadWrapper: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
        },
        uploadArea: {
            width: '100px', // 缩小上传区域
            height: '100px',
            border: '1px dashed #d9d9d9',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#fafafa',
            cursor: 'pointer',
        },
        uploadIcon: {
            fontSize: '20px',
            color: '#999',
        },
        uploadInfo: {
            fontSize: '11px',
            color: '#ff4d4f',
            marginTop: '6px',
        },
        formItem: {
            marginBottom: '16px',
        },
        saveButton: {
            marginTop: '20px',
            display: 'block',
            margin: '20px auto 0',
        },
    };
});

export default (): React.ReactNode => {

    const {styles} = useStyles();
    const [form] = Form.useForm();
    const [apkFile, setApkFile] = useState<File | null>(null);
    const [apkUrl, setApkUrl] = useState<string | undefined>();
    const [loading, setLoading] = useState<boolean>(false);
    // 发布按钮倒计时相关
    const [publishCountdown, setPublishCountdown] = useState(0);
    const [publishDisabled, setPublishDisabled] = useState(false);


    const [appVersions, setAppVersions] = useState();
    const getApp = async()=>{
        await getSystemConfigAppVersions({
            onSuccess: (res) => {
                setAppVersions(res?.data);
            },
            onFail: (err) => {
                message.error(err?.msg);
            },
        })
    }
    useEffect(() => {
        getApp()
    }, []);

    const uploadProps = {
        name: 'file',
        accept: '.apk',
        showUploadList: false,
        beforeUpload: (file: File) => {
            const isApk = file.type === 'application/vnd.android.package-archive' ||
                file.name.endsWith('.apk');
            if (!isApk) {
                message.error('只支持 apk 格式的文件');
                return false;
            }

            const isLt100M = file.size / 1024 / 1024 < 100;
            if (!isLt100M) {
                message.error('文件大小不能超过 100MB');
                return false;
            }

            // 手动调用 uploadImage 接口上传文件
            const formData = new FormData();
            formData.append('file', file);
            formData.append('type', 'apk');

            setLoading(true);

            console.log('开始上传 APK 文件');

            // 使用 fetch 直接上传文件，避免 request.ts 中的 Content-Type 问题
            fetch('http://47.121.119.251:8082/live-app/api/file/upload', {
                method: 'POST',
                headers: {
                    'Authorization': getLoginToken(),
                },
                body: formData,
            })
                .then(response => response.json())
                .then(res => {
                    console.log('上传成功回调:', res);
                    if (res?.code === 200 && res?.data) {
                        // 去除反引号和空格
                        const downUrl = res.data.replace(/`/g, '').trim();
                        console.log('设置 apkUrl:', downUrl);
                        setApkFile(file);
                        setApkUrl(downUrl);
                        message.success('APK文件上传成功');
                    } else {
                        console.log('上传失败，res:', res);
                        message.error('上传失败');
                    }
                    setLoading(false);
                })
                .catch(error => {
                    console.log('上传失败回调:', error);
                    message.error('APK文件上传失败：' + error?.message);
                    setLoading(false);
                });

            // 阻止自动上传
            return false;
        },
    };

    const handleSubmit = async (values: any) => {
        // 检查是否已上传APK文件
        if (!apkUrl) {
            message.error('请上传APK文件');
            return;
        }

        await setSystemConfigAppVersion({
            body: {
                ...values,
                prereleaseDownloadUrl: apkUrl
            },
            onSuccess: async (res: any) => {
                if (res.code === 200) {
                    // 启动60秒倒计时
                    setPublishCountdown(60);
                    setPublishDisabled(true);

                    const countdownInterval = setInterval(() => {
                        setPublishCountdown((prev) => {
                            if (prev <= 1) {
                                clearInterval(countdownInterval);
                                // 倒计时结束，保持发布按钮显示（publishDisabled 仍为 true）
                                return 0;
                            }
                            return prev - 1;
                        });
                    }, 1000);

                    await releaseSystemConfigAppVersion({
                        body: {
                            ...values,
                            prereleaseDownloadUrl: apkUrl
                        },
                        onSuccess: (res: any) => {
                            message.success(res?.msg);
                        },
                        onFail: (res: any) => {
                            message.error(res?.msg);
                        }
                    })
                }
                // form.resetFields();
                // setApkFile(null);
                // setApkUrl(undefined);
            },
            onFail: (res: any) => {
                message.error(res?.msg);
            }
        });

    };

    /**
     * 下载APK文件
     */
    const handleDownload = () => {
        console.log('下载链接:', appVersions?.currentDownloadUrl);
        if (!appVersions?.currentDownloadUrl) {
            message.error('下载链接不存在');
            return;
        }
        
        const link = document.createElement('a');
        link.href = appVersions.currentDownloadUrl;
        link.download = `app_${appVersions.currentVersion}.apk`;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    /**
     * 发布按钮处理函数
     */
    const handlePublish = async () => {
        const values = await form.validateFields();

        await releaseSystemConfigAppVersions({
            body: {
                ...values,
                prereleaseDownloadUrl: apkUrl
            },
            onSuccess: (res: any) => {
                message.success(res?.msg);
                // 发布成功后重置状态，显示保存按钮
                setPublishCountdown(0);
                setPublishDisabled(false);
            },
            onFail: (res: any) => {
                message.error(res?.msg);
            }
        });
    };

    return (
        <Body>
            <div className={styles.container}>
                <Card className={styles.uploadCard}>
                    <div style={{marginBottom:"20px"}}>当前线上版本：{appVersions?.currentVersion}<span onClick={handleDownload} style={{marginLeft:"10px",color:"#1890FF",cursor:"pointer"}}>点击下载</span></div>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSubmit}
                    >

                        <Item
                            name="prereleaseVersion"
                            label="预备发布版本"
                            className={styles.formItem}
                            initialValue="1.0.2"
                        >
                            <Input disabled />
                        </Item>

                        <Item
                            rules={[{required: true, message: '请上传APK文件'}]}
                            className={styles.formItem}
                        >
                            <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                                <Upload
                                    {...uploadProps}
                                >
                                    <Button type="primary" icon={<UploadOutlined/>}>
                                        上传APK
                                    </Button>
                                </Upload>
                                {loading && (
                                    <Spin size="small"/>
                                )}

                                <div className={styles.uploadInfo}>*支持APK格式，文件大小不超过100MB</div>
                            </div>
                        </Item>

                        {apkFile && (
                            <div style={{fontSize: '12px', color: '#666'}}>
                                {apkFile.name} {apkUrl && '(已上传)'}
                            </div>
                        )}
                        <Item className={styles.saveButton}>
                            <div style={{position: "fixed", bottom: "20px", display: 'flex', gap: '12px'}}>
                                {/* 保存按钮：初始显示，发布成功后重新显示 */}
                                {publishCountdown === 0 && !publishDisabled && (
                                    <Button type="primary" htmlType="submit">
                                        保存
                                    </Button>
                                )}
                                {/* 发布按钮：保存成功后显示，发布成功后隐藏 */}
                                {publishCountdown > 0 || publishDisabled ? (
                                    <Button 
                                        type="primary" 
                                        disabled={publishCountdown > 0}
                                        onClick={() => handlePublish()}
                                    >
                                        {publishCountdown > 0 ? `发布(${publishCountdown}s)` : '发布'}
                                    </Button>
                                ) : null}
                            </div>
                        </Item>
                    </Form>
                </Card>
            </div>
        </Body>
    );
};