import React, { useEffect, useState } from 'react';
import Body from "@/components/body";
import { Input, Switch, Upload, Button, Radio, message, Row, Col } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { createStyles } from 'antd-style';
import {addOrUpdateLiveConfig, getLiveConfig} from "@/service/live";
import {uploadImage} from "@/service/otherSetting/systemSetting";
import { compressImage, checkFileSize, formatFileSize } from "@/util/imageCompress";

const useStyles = createStyles(() => {
    return {
        formContainer: {
            padding: '24px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        },
        section: {
            marginBottom: '32px',
            paddingBottom: '24px',
            borderBottom: '1px solid #f0f0f0',
            '&:last-child': {
                borderBottom: 'none',
                marginBottom: '0',
                paddingBottom: '0',
            },
        },
        sectionTitle: {
            fontSize: '16px',
            fontWeight: 600,
            color: '#333',
            marginBottom: '20px',
            paddingLeft: '8px',
            borderLeft: '4px solid #1890ff',
        },
        formRow: {
            display: 'flex',
            alignItems: 'center',
            marginBottom: '16px',
        },
        label: {
            width: '140px',
            fontWeight: 500,
            color: '#333',
            marginRight: '16px',
            flexShrink: 0,
        },
        labelSm: {
            width: '130px',
            fontWeight: 500,
            color: '#333',
            marginRight: '16px',
            flexShrink: 0,
        },
        switchLabel: {
            width: '60px',
            fontWeight: 500,
            color: '#333',
            marginRight: '16px',
            flexShrink: 0,
        },
        formItem: {
            flex: 1,
        },
        uploadArea: {
            width: '180px',
            height: '120px',
            border: '1px dashed #d9d9d9',
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#fafafa',
            cursor: 'pointer',
            overflow: 'hidden',
            transition: 'all 0.3s',
            '&:hover': {
                borderColor: '#4096ff',
                backgroundColor: '#f0f5ff',
            },
        },
        uploadIcon: {
            fontSize: '28px',
            color: '#999',
        },
        uploadText: {
            fontSize: '13px',
            color: '#999',
            marginTop: '8px',
        },
        uploadInfo: {
            fontSize: '12px',
            color: '#999',
            marginTop: '8px',
            textAlign: 'center',
            width: "370px"
        },
        imagePreview: {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
        },
        saveButton: {
            marginTop: '24px',
            textAlign: 'center',
        },
        inputGroup: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
        },
        textHint: {
            color: '#666',
            fontSize: '14px',
        },
    };
});

export default (): React.ReactNode => {
    const { styles } = useStyles();

    // 基础设置状态
    const [hookStatus, setHookStatus] = useState(true);
    const [waitTime, setWaitTime] = useState('');
    const [waitContent, setWaitContent] = useState('');
    const [noHandlerTime, setNoHandlerTime] = useState('');
    const [auditStatus, setAuditStatus] = useState(true);
    const [likeStatus, setLikeStatus] = useState(true);

    // 开播提示状态
    const [countdownType, setCountdownType] = useState(1);
    const [notStartedTimeout, setNotStartedTimeout] = useState('');
    const [beforeLive, setBeforeLive] = useState('');
    const [paused, setPaused] = useState('');
    const [endedWithReplay, setEndedWithReplay] = useState('');
    const [endedWithoutReplay, setEndedWithoutReplay] = useState('');

    // 图片资源状态
    const [images, setImages] = useState({
        liveStartImage: '',
        liveLikeImage: '',
        liveGiftIcon: '',
        liveGiftImage: '',
    });

    // 获取直播间配置
    const getLiveConfigData = async () => {
        await getLiveConfig({
            onSuccess: (res) => {
                const data = res?.data || {};
                const handler = data.liveHandlerConfigDto || {};
                const running = data.liveRunningConfigDTO || {};
                const image = data.liveImageConfigDTO || {};

                // 设置基础设置
                setHookStatus(handler.hookStatus ?? true);
                setWaitTime(String(handler.waitTime || ''));
                setWaitContent(handler.waitContent || '');
                setNoHandlerTime(String(handler.noHandlerTime || ''));
                setAuditStatus(handler.auditStatus ?? true);
                setLikeStatus(handler.likeStatus ?? true);

                // 设置开播提示
                setCountdownType(running.countdownType || 1);
                setNotStartedTimeout(running.notStartedTimeout || '');
                setBeforeLive(running.beforeLive || '');
                setPaused(running.paused || '');
                setEndedWithReplay(running.endedWithReplay || '');
                setEndedWithoutReplay(running.endedWithoutReplay || '');

                // 设置图片资源
                setImages({
                    liveStartImage: image.liveStartImage || '',
                    liveLikeImage: image.liveLikeImage || '',
                    liveGiftIcon: image.liveGiftIcon || '',
                    liveGiftImage: image.liveGiftImage || '',
                });
            },
            onFail: (err) => {
                message.error(err?.msg || '获取直播间配置失败');
            },
        })
    }

    useEffect(() => {
        getLiveConfigData().then()
    }, []);


    // 切换评论审核状态
    const changeAuditStatus = (checked: boolean) => {
        setAuditStatus(checked);

        if(!checked) {
            setAuditStatus(checked);
                setWaitTime('0');
                setWaitContent('');
                setNoHandlerTime('0');
        }

    }

    const handleSave = async() => {
        // 构建接口请求数据格式
        const requestData = {
            liveHandlerConfigDto: {
                auditStatus,
                hookStatus,
                likeStatus,
                noHandlerTime: parseInt(noHandlerTime) || 0,
                waitContent,
                waitTime: parseInt(waitTime) || 0,
            },
            liveImageConfigDTO: {
                liveGiftIcon: images.liveGiftIcon,
                liveGiftImage: images.liveGiftImage,
                liveLikeImage: images.liveLikeImage,
                liveStartImage: images.liveStartImage,
            },
            liveRunningConfigDTO: {
                beforeLive,
                countdownType,
                endedWithReplay,
                endedWithoutReplay,
                notStartedTimeout,
                paused,
            },
        };

        await addOrUpdateLiveConfig({
            body:{
                ...requestData
            },
            onSuccess: (res:any) => {
                if(res.code === 200){
                    message.success(res?.msg);
                    getLiveConfigData()
                }
            },
            onFail:(err:any) => {
                message.error(err?.msg);
            },
        })
    };

    const handleImageUpload = async (field: string, info: any) => {
        if (info.file.status === 'done' && info.file.originFileObj) {
            const file = info.file.originFileObj;
            
            // 检查文件大小
            const maxSizeMB = 10;
            if (!checkFileSize(file, maxSizeMB)) {
                message?.error(`文件大小超过限制，当前大小：${formatFileSize(file.size)}，最大允许：${maxSizeMB}MB`);
                return;
            }

            try {
                // 压缩图片
                const compressedBlob = await compressImage(file, 1920, 1080, 0.7);
                
                const formData = new FormData();
                formData.append('file', compressedBlob, file.name);
                formData.append('type', 'image');

                uploadImage({
                    body: formData,
                    onSuccess: (res) => {
                        if (res?.code === 200 && res?.data) {
                            setImages(prev => ({
                                ...prev,
                                [field]: res.data,
                            }));
                            message?.success('图片上传成功');
                        } else {
                            message?.error('图片上传失败');
                        }
                    },
                    onFail: (res) => {
                        message?.error('图片上传失败：' + res?.msg);
                    },
                });
            } catch (error) {
                message?.error('图片压缩失败：' + (error as Error).message);
            }
        }
    };

    const uploadProps = {
        name: 'file',
        showUploadList: false,
        beforeUpload: (file: File) => {
            const isImage = file.type === 'image/jpeg' || file.type === 'image/png';
            if (!isImage) {
                message.error('只支持 JPG、PNG 格式');
                return false;
            }
            return true;
        },
    };

    return (
        <Body>
            <div className={styles.formContainer}>
                {/* 基础设置 */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>基础设置</div>

                    {/* 防挂机 */}
                    <div className={styles.formRow}>
                        <span className={styles.switchLabel}>防挂机</span>
                        <Switch checked={hookStatus} onChange={setHookStatus} />
                        <span className={styles.textHint}>直播页面停留超过</span>
                        <Input
                            style={{ width: '100px', marginLeft: '8px', marginRight: '8px' }}
                            placeholder="请输入"
                            value={waitTime}
                            onChange={(e) => setWaitTime(e.target.value)}
                        />
                        <span className={styles.textHint}>秒后视为挂机，</span>
                        <span className={styles.textHint}>挂机提示内容</span>
                        <Input
                            style={{ width: '300px', marginLeft: '8px' }}
                            placeholder="请输入自定义内容"
                            value={waitContent}
                            onChange={(e) => setWaitContent(e.target.value)}
                        />
                        <span className={styles.textHint}>挂机提示后</span>
                        <Input
                            style={{ width: '100px', marginLeft: '8px', marginRight: '8px' }}
                            placeholder="请输入"
                            value={noHandlerTime}
                            onChange={(e) => setNoHandlerTime(e.target.value)}
                        />
                        <span className={styles.textHint}>秒未解除，则自动退出直播间</span>
                    </div>

                    {/* 评论审核 */}
                    <div className={styles.formRow}>
                        <span className={styles.switchLabel}>评论审核</span>
                        <Switch checked={auditStatus} onChange={changeAuditStatus} />
                    </div>

                    {/* 直播点赞 */}
                    <div className={styles.formRow}>
                        <span className={styles.switchLabel}>直播点赞</span>
                        <Switch checked={likeStatus} onChange={setLikeStatus} />
                    </div>
                </div>

                {/* 开播提示 */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>开播提示</div>

                    <div className={styles.formRow}>
                        <span className={styles.label}>提示类型</span>
                        <Radio.Group value={countdownType} onChange={(e) => setCountdownType(e.target.value)}>
                            <Radio value={1}>开播时间</Radio>
                            <Radio value={2}>倒计时</Radio>
                        </Radio.Group>
                    </div>

                    {/* 各种提示内容 */}
                    <div className={styles.formRow}>
                        <span className={styles.labelSm}>直播未开始提示</span>
                        <Input
                            style={{ width: '350px' }}
                            placeholder="请输入自定义内容"
                            value={notStartedTimeout}
                            onChange={(e) => setNotStartedTimeout(e.target.value)}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <span className={styles.labelSm}>到期未开播提示</span>
                        <Input
                            style={{ width: '350px' }}
                            placeholder="请输入自定义内容"
                            value={beforeLive}
                            onChange={(e) => setBeforeLive(e.target.value)}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <span className={styles.labelSm}>直播暂停提示</span>
                        <Input
                            style={{ width: '350px' }}
                            placeholder="请输入自定义内容"
                            value={paused}
                            onChange={(e) => setPaused(e.target.value)}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <span className={styles.labelSm}>已结束可回放提示</span>
                        <Input
                            style={{ width: '350px' }}
                            placeholder="请输入自定义内容"
                            value={endedWithReplay}
                            onChange={(e) => setEndedWithReplay(e.target.value)}
                        />
                    </div>

                    <div className={styles.formRow}>
                        <span className={styles.labelSm}>已结束不可回放提示</span>
                        <Input
                            style={{ width: '350px' }}
                            placeholder="请输入自定义内容"
                            value={endedWithoutReplay}
                            onChange={(e) => setEndedWithoutReplay(e.target.value)}
                        />
                    </div>
                </div>

                {/* 图片资源 */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>图片资源</div>

                    <Row gutter={24}>
                        {/* 直播默认封面 */}
                        <Col span={6}>
                            <div style={{ textAlign: 'center' }}>
                                <span style={{ display: 'inline-block', marginBottom: '12px', fontWeight: 500, color: '#333' }}>直播默认封面</span>
                                <Upload
                                    {...uploadProps}
                                    onChange={(info) => handleImageUpload('liveStartImage', info)}
                                >
                                    <div className={styles.uploadArea}>
                                        {images.liveStartImage ? (
                                            <img src={images.liveStartImage} alt="封面" className={styles.imagePreview} />
                                        ) : (
                                            <>
                                                <PlusOutlined className={styles.uploadIcon} />
                                                <span className={styles.uploadText}>选择图片</span>
                                            </>
                                        )}
                                    </div>
                                </Upload>
                                <div className={styles.uploadInfo}>推荐尺寸：800*460<br/>支持JPG、PNG格式，&lt;10M</div>
                            </div>
                        </Col>

                        {/* 直播点赞icon */}
                        <Col span={6}>
                            <div style={{ textAlign: 'center' }}>
                                <span style={{ display: 'inline-block', marginBottom: '12px', fontWeight: 500, color: '#333' }}>直播点赞icon</span>
                                <Upload
                                    {...uploadProps}
                                    onChange={(info) => handleImageUpload('liveLikeImage', info)}
                                >
                                    <div className={styles.uploadArea}>
                                        {images.liveLikeImage ? (
                                            <img src={images.liveLikeImage} alt="点赞icon" className={styles.imagePreview} />
                                        ) : (
                                            <>
                                                <PlusOutlined className={styles.uploadIcon} />
                                                <span className={styles.uploadText}>选择图片</span>
                                            </>
                                        )}
                                    </div>
                                </Upload>
                                <div className={styles.uploadInfo}>推荐尺寸：128*128<br/>PNG格式</div>
                            </div>
                        </Col>

                        {/* 观看奖励icon */}
                        <Col span={6}>
                            <div style={{ textAlign: 'center' }}>
                                <span style={{ display: 'inline-block', marginBottom: '12px', fontWeight: 500, color: '#333' }}>观看奖励icon</span>
                                <Upload
                                    {...uploadProps}
                                    onChange={(info) => handleImageUpload('liveGiftIcon', info)}
                                >
                                    <div className={styles.uploadArea}>
                                        {images.liveGiftIcon ? (
                                            <img src={images.liveGiftIcon} alt="奖励icon" className={styles.imagePreview} />
                                        ) : (
                                            <>
                                                <PlusOutlined className={styles.uploadIcon} />
                                                <span className={styles.uploadText}>选择图片</span>
                                            </>
                                        )}
                                    </div>
                                </Upload>
                                <div className={styles.uploadInfo}>推荐尺寸：128*128<br/>PNG格式</div>
                            </div>
                        </Col>

                        {/* 观看奖励图片 */}
                        <Col span={6}>
                            <div style={{ textAlign: 'center' }}>
                                <span style={{ display: 'inline-block', marginBottom: '12px', fontWeight: 500, color: '#333' }}>观看奖励图片</span>
                                <Upload
                                    {...uploadProps}
                                    onChange={(info) => handleImageUpload('liveGiftImage', info)}
                                >
                                    <div className={styles.uploadArea}>
                                        {images.liveGiftImage ? (
                                            <img src={images.liveGiftImage} alt="奖励图片" className={styles.imagePreview} />
                                        ) : (
                                            <>
                                                <PlusOutlined className={styles.uploadIcon} />
                                                <span className={styles.uploadText}>选择图片</span>
                                            </>
                                        )}
                                    </div>
                                </Upload>
                                <div className={styles.uploadInfo}>推荐尺寸：225*300<br/>PNG格式</div>
                            </div>
                        </Col>
                    </Row>
                </div>

                {/* 保存按钮 */}
                <div className={styles.saveButton}>
                    <Button type="primary" onClick={handleSave}>
                        保存
                    </Button>
                </div>
            </div>
        </Body>
    );
};