import React, {useEffect, useState} from 'react';
import Body from "@/components/body";
import {Upload, Button, Typography, Card, Row, Col, message} from 'antd';
import {UploadOutlined} from '@ant-design/icons';
import {createStyles} from 'antd-style';
import {getSystemConfig, uploadImage, setSystemConfigImage} from "@/service/otherSetting/systemSetting";

const {Title} = Typography;

const useStyles = createStyles(() => {
    return {
        container: {
            padding: '10px',
            height: "calc(100vh - 120px)",
        },
        uploadCard: {
            marginBottom: '15px',
            border: 'none',
        },
        uploadWrapper: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
        },
        uploadArea: {
            width: '150px',
            height: '150px',
            border: '1px dashed #d9d9d9',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#fafafa',
            cursor: 'pointer',
        },
        uploadIcon: {
            fontSize: '24px',
            color: '#999',
        },
        uploadInfo: {
            fontSize: '11px',
            color: '#ff4d4f',
            marginTop: '6px',
        },
        saveButton: {
            margin: '90px auto 0',
            display: 'block',
        },
    };
});

export default (): React.ReactNode => {

    const {styles} = useStyles();
    const [inviteCardImage, setInviteCardImage] = useState<string | undefined>();
    const [userAgreementImage, setUserAgreementImage] = useState<string | undefined>();
    const [privacyPolicyImage, setPrivacyPolicyImage] = useState<string | undefined>();
    const [defaultAvatarImage, setDefaultAvatarImage] = useState<string | undefined>();


    const uploadProps = {
        name: 'file',
        accept: '.jpg,.png',
        showUploadList: false,
        beforeUpload: (file: File) => {
            const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png' ||
                file.name.endsWith('.jpg') || file.name.endsWith('.jpeg') || file.name.endsWith('.png');
            if (!isJpgOrPng) {
                message.error('只支持 jpg 和 png 格式的图片');
                return false;
            }
            return true;
        },
    };

    const getList = async () => {
        await getSystemConfig({
            onSuccess: (res) => {
                if (res?.code === 200) {
                    // 处理默认头像图片 URL，去除反引号和空格
                    if (res.data.defaultAvatar) {
                        setDefaultAvatarImage(res.data.defaultAvatar);
                    }
                    // 处理邀请卡片图片 URL，去除反引号和空格
                    if (res.data.invitationCard) {
                        setInviteCardImage(res.data.invitationCard);
                    }
                    // 处理用户协议图片 URL，去除反引号和空格
                    if (res.data.userAgreement) {
                        setUserAgreementImage(res.data.userAgreement);
                    }
                    // 处理隐私政策图片 URL，去除反引号和空格
                    if (res.data.privacyPolicy) {
                        setPrivacyPolicyImage(res.data.privacyPolicy);
                    }
                }
            },
            onFail: (res) => {
                message.error(res?.msg);
            },
        })
    }
    useEffect(() => {
        getList().then()
    }, []);

    return (
        <Body>
            <div className={styles.container} style={{backgroundColor: "#fff"}}>
                <Row>
                    <Col span={12}>
                        <Card className={styles.uploadCard}>
                            <Title level={5}>邀请卡片</Title>
                            <div className={styles.uploadWrapper}>
                                {inviteCardImage ? (
                                    <div className={styles.uploadArea}>
                                        <img src={inviteCardImage} alt="邀请卡片" style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            cursor: 'default'
                                        }}/>
                                    </div>
                                ) : (
                                    <div className={styles.uploadArea}>
                                        <UploadOutlined className={styles.uploadIcon}/>
                                    </div>
                                )}
                                <div style={{marginTop: "95px"}}>
                                    <Upload
                                        {...uploadProps}
                                        onChange={(info) => {
                                            if (info.file.status === 'done' && info.file.originFileObj) {
                                                // 创建 FormData 并上传图片
                                                const formData = new FormData();
                                                formData.append('file', info.file.originFileObj);
                                                formData.append('type', 'image');

                                                uploadImage({
                                                    body: formData,
                                                    onSuccess: (res) => {
                                                        if (res?.code === 200 && res?.data) {
                                                            const imageUrl = res.data;
                                                            setInviteCardImage(imageUrl);
                                                            message.success('邀请卡片图片上传成功');
                                                        } else {
                                                            message.error('上传失败');
                                                        }
                                                    },
                                                    onFail: (res) => {
                                                        message.error('邀请卡片图片上传失败：' + res?.msg);
                                                    }
                                                });
                                            } else if (info.file.status === 'error') {
                                                message.error('上传失败');
                                            }
                                        }}
                                    >
                                        <Button type="primary" icon={<UploadOutlined/>}>
                                            更换图片
                                        </Button>
                                    </Upload>
                                    <div className={styles.uploadInfo}>*推荐上传300*300的jpg/png格式的图片</div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                    <Col span={12}>
                        <Card className={styles.uploadCard}>
                            <Title level={5}>默认头像</Title>
                            <div className={styles.uploadWrapper}>
                                {defaultAvatarImage ? (
                                    <div className={styles.uploadArea}>
                                        <img src={defaultAvatarImage} alt="默认头像" style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            cursor: 'default'
                                        }}/>
                                    </div>
                                ) : (
                                    <div className={styles.uploadArea}>
                                        <UploadOutlined className={styles.uploadIcon}/>
                                    </div>
                                )}
                                <div style={{marginTop: "95px"}}>
                                    <Upload
                                        {...uploadProps}
                                        onChange={(info) => {
                                            if (info.file.status === 'done' && info.file.originFileObj) {
                                                // 创建 FormData 并上传图片
                                                const formData = new FormData();
                                                formData.append('file', info.file.originFileObj);
                                                formData.append('type', 'image');

                                                uploadImage({
                                                    body: formData,
                                                    onSuccess: (res) => {
                                                        if (res?.code === 200 && res?.data) {
                                                            const imageUrl = res.data;
                                                            setDefaultAvatarImage(imageUrl);
                                                            message.success('默认头像图片上传成功');
                                                        } else {
                                                            message.error('上传失败');
                                                        }
                                                    },
                                                    onFail: (res) => {
                                                        message.error('默认头像图片上传失败：' + res?.msg);
                                                    }
                                                });
                                            } else if (info.file.status === 'error') {
                                                message.error('上传失败');
                                            }
                                        }}
                                    >
                                        <Button type="primary" icon={<UploadOutlined/>}>
                                            更换图片
                                        </Button>
                                    </Upload>
                                    <div className={styles.uploadInfo}>*推荐上传300*300的jpg/png格式的图片</div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                </Row>


                <Row gutter={24}>
                    <Col span={12}>
                        <Card className={styles.uploadCard}>
                            <Title level={5}>用户协议</Title>
                            <div className={styles.uploadWrapper}>
                                {userAgreementImage ? (
                                    <div className={styles.uploadArea}>
                                        <img src={userAgreementImage} alt="用户协议" style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            cursor: 'default'
                                        }}/>
                                    </div>
                                ) : (
                                    <div className={styles.uploadArea}>
                                        <UploadOutlined className={styles.uploadIcon}/>
                                    </div>
                                )}
                                <div style={{marginTop: "95px"}}>
                                    <Upload
                                        {...uploadProps}
                                        onChange={(info) => {
                                            if (info.file.status === 'done' && info.file.originFileObj) {
                                                // 创建 FormData 并上传图片
                                                const formData = new FormData();
                                                formData.append('file', info.file.originFileObj);
                                                formData.append('type', 'image');

                                                uploadImage({
                                                    body: formData,
                                                    onSuccess: (res) => {
                                                        if (res?.code === 200 && res?.data) {
                                                            const imageUrl = res.data;
                                                            setUserAgreementImage(imageUrl);
                                                            message.success('用户协议图片上传成功');
                                                        } else {
                                                            message.error('上传失败');
                                                        }
                                                    },
                                                    onFail: (res) => {
                                                        message.error('用户协议图片上传失败：' + res?.msg);
                                                    }
                                                });
                                            } else if (info.file.status === 'error') {
                                                message.error('上传失败');
                                            }
                                        }}
                                    >
                                        <Button type="primary" icon={<UploadOutlined/>}>
                                            更换图片
                                        </Button>
                                    </Upload>
                                    <div className={styles.uploadInfo}>*推荐上传jpg/png格式的图片</div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                    <Col span={12}>
                        <Card className={styles.uploadCard}>
                            <Title level={5}>隐私政策</Title>
                            <div className={styles.uploadWrapper}>
                                {privacyPolicyImage ? (
                                    <div className={styles.uploadArea}>
                                        <img src={privacyPolicyImage} alt="隐私政策" style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                            cursor: 'default'
                                        }}/>
                                    </div>
                                ) : (
                                    <div className={styles.uploadArea}>
                                        <UploadOutlined className={styles.uploadIcon}/>
                                    </div>
                                )}
                                <div style={{marginTop: "95px"}}>
                                    <Upload
                                        {...uploadProps}
                                        onChange={(info) => {
                                            if (info.file.status === 'done' && info.file.originFileObj) {
                                                // 创建 FormData 并上传图片
                                                const formData = new FormData();
                                                formData.append('file', info.file.originFileObj);
                                                formData.append('type', 'image');

                                                uploadImage({
                                                    body: formData,
                                                    onSuccess: (res) => {
                                                        if (res?.code === 200 && res?.data) {
                                                            const imageUrl = res.data;
                                                            setPrivacyPolicyImage(imageUrl);
                                                            message.success('隐私政策图片上传成功');
                                                        } else {
                                                            message.error('上传失败');
                                                        }
                                                    },
                                                    onFail: (res) => {
                                                        message.error('隐私政策图片上传失败：' + res?.msg);
                                                    }
                                                });
                                            } else if (info.file.status === 'error') {
                                                message.error('上传失败');
                                            }
                                        }}
                                    >
                                        <Button type="primary" icon={<UploadOutlined/>}>
                                            更换图片
                                        </Button>
                                    </Upload>
                                    <div className={styles.uploadInfo}>*推荐上传jpg/png格式的图片</div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                </Row>

                <Button type="primary" className={styles.saveButton} onClick={async() => {
                    // 调用设置系统配置接口，保存所有图片 URL 和 ids
                   await setSystemConfigImage({
                        body: {
                            defaultAvatar: defaultAvatarImage,
                            privacyPolicy: privacyPolicyImage,
                            invitationCard: inviteCardImage,
                            userAgreement: userAgreementImage,
                        },
                        onSuccess: (res:any) => {
                            message?.success(res?.msg);
                            getList()
                        },
                        onFail: (res) => {
                            message?.error( res?.msg);
                        }
                    });
                }}>
                    保存
                </Button>
            </div>
        </Body>
    );
};