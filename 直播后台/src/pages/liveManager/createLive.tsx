import React, {useEffect, useRef, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import * as echarts from 'echarts';
import Body from "@/components/body";
import {ActionType, ProTable, ProFormDatePicker} from "@ant-design/pro-components";
import {Title, TooltipIfOverflow} from "@/components";
import dayjs from 'dayjs';
import {
    App,
    Button,
    Card,
    DatePicker,
    Drawer, Dropdown,
    Form,
    Input,
    message,
    Modal,
    ModalFuncProps,
    ModalProps, QRCode,
    Select,
    Switch,
    Table,
    Tabs,
    Tooltip,
    Upload
} from "antd";
import {getData} from "@/util/page";
import {createStyles} from 'antd-style';

import {
    CheckCircleOutlined,
    CopyOutlined,
    DownOutlined,
    ExclamationCircleOutlined,
    MinusOutlined,
    PlayCircleOutlined,
    PlusOutlined,
    ShareAltOutlined,
    UploadOutlined
} from "@ant-design/icons";
import {allowRecord, getDetailList, getLiveList} from "@/service/analyticsFF";
import {getChannelList} from "@/service/channel";
import {uploadImage} from "@/service/otherSetting/systemSetting";
import {
    auditComment,
    createLives, getCommentList,
    getDetailLists, getLiveConfigData, getRewardList, getRewardProgress,
    getStatDetailLists, getUserCommentLists, getUserDetailExportLists, getUserDetailLists,
    getUserMarketAnalysisLists, getUserSourceLists,
    getUserTrendLists, saveLiveConfigData, startLive, stopLive, validateMaterial
} from "@/service/live";
import {getAnchorList} from "@/service/otherSetting/liveAccount";
import {getMarketList} from "@/service/material";
import {getMaterialList} from "@/service/marketing";
import {addOrUpdateChannel, deleteChannels} from "@/service/channel";

const useStyles = createStyles(({css}) => {
    return {
        uploadWrapper: {
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
        },
        uploadArea: {
            width: '390px',
            height: '160px',
            border: '1px dashed #d9d9d9',
            borderRadius: '4px',
            display: 'flex',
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
            fontSize: '24px',
            color: '#999',
        },
        uploadInfo: {
            fontSize: '12px',
            color: '#666',
            marginTop: '6px',
        },
    };
});

export default (): React.ReactNode => {
    const actionRef = useRef<ActionType>(null);
    const actionRef1 = useRef<ActionType>(null);

    const chartRef = useRef<HTMLDivElement>(null);
    const [searchParams] = useSearchParams();

    const liveId = searchParams.get('id');

    /**
     * @param pagination 分页参数
     */
    const [pagination, setPagination] = useState({
        pageNo: 1,
        pageSize: 10,
    });


    const column: any = [

        {
            title: '开播时间',
            dataIndex: 'timeRange',
            valueType: 'dateTimeRange',
            fieldProps: {
                showTime: true,
                format: 'YYYY-MM-DD HH:mm:ss',
                placeholder: ['开始时间', '结束时间'],
            },
            hideInTable: true,
        },
        {
            title: '直播ID',
            dataIndex: 'id',
        },
        {
            title: '直播码',
            dataIndex: 'roomCode',
            hideInSearch: true,
        },
        {
            title: '开播账号',
            dataIndex: 'anchorUsername',
        },
        {
            title: '手机号码',
            dataIndex: 'anchorPhone',
        },
        {
            title: '直播间名称',
            dataIndex: 'title',

        },
        {
            title: '开播类型',
            dataIndex: 'liveType',
            valueEnum: {
                1: '直播',
                2: '伪直播',
            },
            render: (_: any, record: any) => {
                return record?.liveType == 1 ? "直播" : "伪直播"
            },
        },
        {
            title: '开播时间',
            dataIndex: 'startTime',
            hideInSearch: true,
        },
        {
            title: '直播状态',
            dataIndex: 'liveStatus',
            valueEnum: {
                0: '未开播',
                1: '直播中（已推流）',
                2: '已下播',
                3: '直播中（未推流）',
            },
            render: (_: any, record: any) => {
                return record?.liveStatusName
            },
        },
        {
            title: '下播时间',
            dataIndex: 'endTime',
            hideInSearch: true,
        },
        {
            title: '直播时长(分钟)',
            dataIndex: 'time',
            hideInSearch: true,
        },
        {
            title: '观众人数',
            dataIndex: 'watchCount',
            hideInSearch: true,
        },
        {
            title: '允许回放',
            dataIndex: 'recordFlag',
            render: (_: any, record: any) => {
                return <a style={{color: "#3b6df6"}}
                          onClick={() => allowClick(record)}>{record?.recordFlag == 0 ? "否" : "是"}</a>
            },
            hideInSearch: true,
        },
        {
            title: '操作',
            dataIndex: 'Option',
            hideInSearch: true,
            width: 80,
            editable: false,
            fixed: 'right',
            render: (_text: string, record: any) => {
                const baseItems: any = [
                    {
                        key: "detail",
                        label: (
                            <a style={{fontSize: "small"}} onClick={() => {
                                liveDetail(record?.id)
                            }}>
                                直播间管理
                            </a>
                        )
                    },
                    (record?.liveStatus === 0 ) && {
                        key: "live",
                        label: (
                            <a style={{fontSize: "small"}} onClick={() => {
                                liveDetails1(record)
                            }}>
                                开播
                            </a>
                        )
                    },
                    (record?.liveStatus === 1 ) && {
                        key: "live",
                            label: (
                                <a style={{fontSize: "small"}} onClick={() => {
                                    liveDetails(record)
                                }}>
                                    下播
                                </a>
                            )
                    },
                ];
                return <Dropdown menu={{
                    items: baseItems
                }} trigger={['click']} placement="bottom" arrow={true}>
                    <Button size={"small"} onClick={e => e.preventDefault()}>操
                        作 <DownOutlined/>
                    </Button>
                </Dropdown>;
            }
        },
    ];


    const {modal} = App.useApp()

    // 是否允许回放
    const [deleteBtn, setDeleteBtn] = useState(false)
    const allowClick = async (val: any) => {

        modal?.confirm({
            title: val?.recordFlag == 0 ? '确定允许该直播回放吗?' : '确定禁止该直播回放吗?',
            content: val?.recordFlag == 0 ? '允许后直播将可以进行回放' : '禁止后直播将无法进行回放',
            icon: <ExclamationCircleOutlined/>,
            okType: 'primary',
            loading: deleteBtn,
            onOk: async () => {
                setDeleteBtn(true)
                await allowRecord({
                    body: {
                        roomId: val?.id,
                        recordFlag: val?.recordFlag == 0 ? 1 : 0
                    },
                    onSuccess: (res: any) => {
                        message?.success(res.msg)
                        actionRef.current?.reload()
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                    onFinally: () => {
                        setDeleteBtn(false)
                    }
                })
            }
        } as ModalProps as ModalFuncProps)
    }

    /**
     * 开播下播
     */

    const [liveBtn, setLiveBtn] = useState(false)
    const liveDetails1 = (val:any)=>{
        if (val?.liveStatus == 0 && val?.pushUrl) {
            modal?.info({
                title: '推流地址',
                content: (
                    <div>
                        <Input
                            style={{ width: '400px', marginTop: '10px' }}
                            value={val.pushUrl}
                            readOnly
                        />
                        <Button
                            type="primary"
                            style={{ marginTop: '10px' }}
                            onClick={() => {
                                navigator.clipboard.writeText(val.pushUrl)
                                message?.success('已复制到剪贴板')
                            }}
                        >
                            <CopyOutlined /> 复制推流地址
                        </Button>
                    </div>
                ),
                width: 500,
            })
        }
    }
    const liveDetails = async (val: any) => {
        modal?.confirm({
            title:'确定下播该直播吗?',
            content: '下播后直播将无法进行直播',
            icon: <ExclamationCircleOutlined/>,
            okType: 'primary',
            loading: liveBtn,
            onOk: async () => {
                setLiveBtn(true)
                await stopLive({
                    body: {roomId: val?.id},
                    onSuccess: (res: any) => {
                        message?.success(res.msg)
                        actionRef.current?.reload()

                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                    onFinally: () => {
                        setLiveBtn(false)
                    }
                })
            }
        } as ModalProps as ModalFuncProps)
    }



    /**
     * 获取频道列表
     */
    const [channelList, setChannelList] = useState<any[]>([])
    const [liveAccount, setLiveAccount] = useState<any[]>([])
    const getChannelListData = async (pageNo: number = 1, pageSize: number = 10) => {
        await getChannelList({
            body: {
                pageNo: pageNo,
                pageSize: pageSize
            },
            onSuccess: (res: any) => {
                if (res.code === 200) {
                    setChannelList(res?.data?.list?.map((item: any) => ({
                        label: item?.channelName,
                        value: item?.id,
                    })))
                    setLiveAccount(res?.data?.list)
                    setChannelPagination({
                        pageNo: res?.data?.pageNum || 1,
                        pageSize: res?.data?.pageSize || 10,
                        total: res?.data?.total || 0
                    })
                }
            },
            onFail: (err: any) => {
                message?.error(err.msg)
            },
        })
    }


    /**
     * 设置直播间加密值
     */
    const [seeType, setSeeType] = useState(1)
    const changeSeeType = (val: any) => {
        setSeeType(val)
    }


    const {styles} = useStyles();

    /**
     *  创建直播间
     *  @param drawerOpen  抽屉是否打开
     */
    const [drawerOpen, setDrawerOpen] = useState(false)
    const [form] = Form.useForm()
    const [coverImage, setCoverImage] = useState<string | undefined>()
    const [uploading, setUploading] = useState(false)

    // 创建成功弹窗相关
    const [successModalVisible, setSuccessModalVisible] = useState(false)
    const [successData, setSuccessData] = useState({roomCode: '', pushUrl: ''})

    // 选择开播账号相关
    const [anchorModalVisible, setAnchorModalVisible] = useState(false)
    const [anchorList, setAnchorList] = useState<any[]>([])
    const [selectedAnchor, setSelectedAnchor] = useState<any>(null)
    const [anchorSearchText, setAnchorSearchText] = useState('')
    const [anchorPagination, setAnchorPagination] = useState({pageNo: 1, pageSize: 10, total: 0})

    // 选择频道相关
    const [channelModalVisible, setChannelModalVisible] = useState(false)
    const [selectedChannel, setSelectedChannel] = useState<any>(null)
    const [channelPagination, setChannelPagination] = useState({pageNo: 1, pageSize: 10, total: 0})
    const [channelForm] = Form.useForm()
    const [channelEditModalVisible, setChannelEditModalVisible] = useState(false)
    const [editingChannel, setEditingChannel] = useState<any>(null)

    // 素材库选择相关
    const [materialModalVisible, setMaterialModalVisible] = useState(false)
    const [selectedMaterial, setSelectedMaterial] = useState<any>(null)
    const [materialPagination, setMaterialPagination] = useState({pageNo: 1, pageSize: 10})
    const [materialSearchText, setMaterialSearchText] = useState('')
    const [materialSource, setMaterialSource] = useState(0)
    const [currentLiveType, setCurrentLiveType] = useState(1)
    const [materialConfigured, setMaterialConfigured] = useState(false)
    const materialTableRef = useRef<ActionType>(null)

    // 上传图片
    const uploadProps = {
        name: 'file',
        accept: '.jpg,.png,.jpeg',
        showUploadList: false,
        beforeUpload: (file: File) => {
            const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png' ||
                file.name?.endsWith('.jpg') || file.name?.endsWith('.jpeg') || file.name?.endsWith('.png');
            if (!isJpgOrPng) {
                message?.error('只支持 jpg、jpeg 和 png 格式的图片');
                return false;
            }
            const isLt10M = file.size / 1024 / 1024 < 10;
            if (!isLt10M) {
                message?.error('图片大小不能超过 10MB');
                return false;
            }
            return true;
        },
    };


    // 获取开播账号列表
    const getAnchorListData = async (pageNo: number = 1, searchText: string = '') => {
        await getAnchorList({
            body: {
                pageNo,
                pageSize: anchorPagination.pageSize,
                username: searchText || undefined,
            },
            onSuccess: (res) => {
                if (res.code === 200) {
                    setAnchorList(res?.data?.list || []);
                    setAnchorPagination(prev => ({
                        ...prev,
                        total: res?.data?.total || 0,
                        pageNo,
                    }));
                }
            },
            onFail: (err) => {
                message.error(err.msg);
            },
        });
    };

    // 打开选择账号弹窗
    const openAnchorModal = () => {
        setAnchorModalVisible(true);
        setSelectedAnchor(null);
        setAnchorSearchText('');
        getAnchorListData();
    };

    // 关闭选择账号弹窗
    const closeAnchorModal = () => {
        setAnchorModalVisible(false);
        setSelectedAnchor(null);
        setAnchorSearchText('');
    };

    // 打开选择频道弹窗
    const openChannelModal = () => {
        setChannelModalVisible(true);
        setSelectedChannel(null);
        setChannelPagination({pageNo: 1, pageSize: 10, total: 0});
        getChannelListData(1, 10);
    };

    // 关闭选择频道弹窗
    const closeChannelModal = () => {
        setChannelModalVisible(false);
        setSelectedChannel(null);
    };

    // 确认选择频道
    const confirmSelectChannel = () => {
        if (selectedChannel) {
            form.setFieldValue('channelId', selectedChannel.id);
        }
        closeChannelModal();
    };

    // 修改频道
    const editChannel = (record: any) => {
        setEditingChannel(record);
        channelForm.setFieldsValue({
            id: record.id,
            channelName: record.channelName,
        });
        setChannelEditModalVisible(true);
    };

    // 保存频道修改
    const saveChannelEdit = async () => {
        const values = await channelForm.validateFields();
        await addOrUpdateChannel({
            body: values,
            onSuccess: (res: any) => {
                message.success(res.msg);
                setChannelEditModalVisible(false);
                channelForm.resetFields();
                getChannelListData(channelPagination.pageNo, channelPagination.pageSize);
            },
            onFail: (err: any) => {
                message.error(err.msg);
            },
        });
    };

    // 删除频道
    const handleDeleteChannel = async (id: any) => {
        modal?.confirm({
            title: '确定删除该频道吗?',
            content: '删除后该频道不可恢复？',
            icon: <ExclamationCircleOutlined/>,
            okType: 'danger',
            onOk: async () => {
                await deleteChannels({
                    body: {id},
                    onSuccess: (res: any) => {
                        message.success(res.msg);
                        getChannelListData(channelPagination.pageNo, channelPagination.pageSize);
                    },
                    onFail: (err: any) => {
                        message.error(err.msg);
                    },
                });
            },
        });
    };

    // 打开添加频道弹窗
    const openAddChannelModal = () => {
        channelForm.resetFields();
        setEditingChannel(null);
        setChannelEditModalVisible(true);
    };

    // 关闭频道编辑弹窗
    const closeChannelEditModal = () => {
        setChannelEditModalVisible(false);
        channelForm.resetFields();
        setEditingChannel(null);
    };

    // 打开选择规则弹窗
    const openRuleModal = (index: number) => {
        setRuleModalVisible(true);
        setSelectedRule(null);
        setCurrentEditingRuleIndex(index);
    };

    // 关闭选择规则弹窗
    const closeRuleModal = () => {
        setRuleModalVisible(false);
        setSelectedRule(null);
    };

    // 选择规则
    const handleSelectRule = (rule: any) => {
        setSelectedRule(rule);
    };

    // 确认选择规则
    const confirmSelectRule = () => {
        if (selectedRule) {
            const newRules = [...giftRule];
            newRules[currentEditingRuleIndex] = {
                ...giftRule[currentEditingRuleIndex],
                id: selectedRule.id,
                marketingRuleId: selectedRule.id,
                upCount: 0,
                downCount: selectedRule.waitTime,
                waitTime: selectedRule.waitTime,
                giftNum: selectedRule.giftNum,
                giftCount: selectedRule.giftCount,
                giftTotal: selectedRule.giftTotal,
            };
            setGiftRules(newRules);
        }
        closeRuleModal();
    };

    // 选择账号
    const handleSelectAnchor = (anchor: any) => {
        setSelectedAnchor(anchor);
    };

    // 确认选择账号
    const confirmSelectAnchor = () => {
        if (selectedAnchor) {
            form.setFieldValue('anchorId', selectedAnchor.id);
            form.setFieldValue('anchorName', selectedAnchor.username);
            form.setFieldValue('anchorPhone', selectedAnchor.phone);
            form1.setFieldValue('anchorId', selectedAnchor.id);
            form1.setFieldValue('anchorName', selectedAnchor.username);
            form1.setFieldValue('anchorPhone', selectedAnchor.phone);
            closeAnchorModal();
        }
    };

    // 搜索账号
    const handleAnchorSearch = () => {
        getAnchorListData(1, anchorSearchText);
    };

    // 重置搜索
    const resetAnchorSearch = () => {
        setAnchorSearchText('');
        getAnchorListData(1);
    };

    const createLive = () => {
        getChannelListData()
        setDrawerOpen(true)
    }

    const handleCancel = () => {
        setDrawerOpen(false);
        setCoverImage(undefined);
        form.resetFields();
    }

    const onFinish = async (values: any) => {
        const formattedValues = {...values};

        if (values.gmtLivePlanStart) {
            formattedValues.gmtLivePlanStart = values.gmtLivePlanStart.format('YYYY-MM-DD HH:mm:ss');
        }

        await createLives({
            body: formattedValues,
            onSuccess: (res: any) => {
                if (res.code === 200) {
                    message?.success(res.msg)
                    setDrawerOpen(false);
                    actionRef.current?.reload()
                    // 显示成功弹窗
                    setSuccessData({
                        roomCode: res.data?.roomCode || '',
                        pushUrl: res.data?.pushUrl || '',
                    });
                    setSuccessModalVisible(true);
                }
            },
            onFail: (err: any) => {
                message?.error(err.msg)
            },
        })
    }


    /**
     * 直播间详情
     * @param detailDrawerVisible 直播间管理抽屉是否显示
     * @param currentLiveData 直播间详情数据
     * @param detailActiveTab 直播间详情抽屉当前选中的tab
     * @param statLiveData 直播间热度数据
     * @param userTrendLiveData 直播观众趋势图数据
     * @param userMarketAnalysisLiveData 观众时长分析数据
     * @param userSourceLiveData 观众来源数据
     * @param userCommentLiveData 观众评论数据
     * @param userDetailLiveData 观众详细数据
     * @param form1 直播间配置数据表单
     * @param coverImage1 直播间封面图片
     * @param marketData 直播间配置积分规则
     * @param commentList 评论列表
     * @param commentPagination 评论分页
     * @param rewardList 奖励积分列表
     * @param rewardPagination 奖励积分分页
     * @param rewardSearch 奖励积分搜索参数
     * @param rewardProgress 奖励积分进度
     */
    const [form1] = Form.useForm();

    const [detailDrawerVisible, setDetailDrawerVisible] = useState(false)
    const [currentRoomId, setCurrentRoomId] = useState<string>('')
    const [currentLiveData, setCurrentLiveData] = useState<any>(null)
    const [detailActiveTab, setDetailActiveTab] = useState('liveData')

    // 分享弹窗相关
    const [shareModalVisible, setShareModalVisible] = useState(false)
    const [shareToken, setShareToken] = useState('')

    // 播放器弹窗相关
    const [playerModalVisible, setPlayerModalVisible] = useState(false)
    const [playerUrl, setPlayerUrl] = useState('')

    const [statLiveData, setStatLiveData] = useState<any>(null)
    const [userTrendLiveData, setUserTrendLiveData] = useState<any>(null)
    const [userMarketAnalysisLiveData, setUserMarketAnalysisLiveData] = useState<any>(null)
    const marketAnalysisChartRef = useRef<HTMLDivElement>(null);
    let marketAnalysisChart: echarts.ECharts | null = null;
    const [userSourceLiveData, setUserSourceLiveData] = useState<any>(null)
    const userSourceChartRef = useRef<HTMLDivElement>(null);
    let userSourceChart: echarts.ECharts | null = null;
    const [userCommentLiveData, setUserCommentLiveData] = useState<any>(null)
    const [userDetailLiveData, setUserDetailLiveData] = useState<any>(null)
    const [coverImage1, setCoverImage1] = useState<string>('');
    const [marketData, setMarketData] = useState();
    const [commentList, setCommentList] = useState<any[]>([])
    const [commentPagination, setCommentPagination] = useState({pageNo: 1, pageSize: 10, total: 0})
    const [rewardList, setRewardList] = useState<any[]>([])
    const [rewardPagination, setRewardPagination] = useState({pageNo: 1, pageSize: 10, total: 0})
    const [rewardSearch, setRewardSearch] = useState({inviteCode: '', phone: ''})
    const [rewardProgress, setRewardProgress] = useState<any>(null)

    // 观看奖励规则状态
    const [giftType, setGiftType] = useState<number>(0) // 0:未配置, 1:积分红包
    const [giftRule, setGiftRules] = useState<any[]>([
        {upCount: 0, downCount: 0, marketingRuleId: null},
    ]);

    // 选择规则弹窗相关
    const [ruleModalVisible, setRuleModalVisible] = useState(false)
    const [ruleList, setRuleList] = useState<any[]>([])
    const [selectedRule, setSelectedRule] = useState<any>(null)
    const [currentEditingRuleIndex, setCurrentEditingRuleIndex] = useState<number>(0)
    const [rulePagination, setRulePagination] = useState({pageNo: 1, pageSize: 10, total: 0})


    useEffect(() => {
        if (detailActiveTab !== 'liveData' || !detailDrawerVisible || !userTrendLiveData || userTrendLiveData.length === 0) {
            return;
        }

        let chart: echarts.ECharts | null = null;

        const initChart = () => {
            if (chartRef.current) {
                // 先销毁旧实例
                const existingInstance = echarts.getInstanceByDom(chartRef.current);
                if (existingInstance) {
                    existingInstance.dispose();
                }

                chart = echarts.init(chartRef.current);

                // 确保数据存在且格式正确
                if (!userTrendLiveData || userTrendLiveData.length === 0) {
                    console.warn('用户趋势数据为空');
                    return;
                }

                const data = userTrendLiveData
                    .filter((item: any) => item.time && item.userCount !== undefined)
                    .map((item: any) => [
                        new Date(item.time).getTime(),
                        item.userCount
                    ])
                    .sort((a: any, b: any) => a[0] - b[0]); // 按时间排序

                if (data.length === 0) {
                    console.warn('处理后数据为空');
                    return;
                }

                // 计算时间范围
                const timeMin = data[0][0];
                const timeMax = data[data.length - 1][0];

                const option = {
                    tooltip: {
                        trigger: 'axis',
                        position: function (pt: any) {
                            return [pt[0], '10%'];
                        },
                        formatter: function (params: any) {
                            const date = new Date(params[0].value[0]);
                            const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
                            return `${formatted}<br/>${params[0].seriesName}: ${params[0].value[1]}`;
                        },
                    },
                    toolbox: {
                        right: 20,
                    },
                    grid: {
                        left: '3%',
                        right: '4%',
                        bottom: '15%', // 减小底部间距，为 dataZoom 留空间
                        containLabel: true
                    },
                    xAxis: {
                        type: 'time',
                        boundaryGap: false,
                        min: timeMin, // 设置最小时间
                        max: timeMax, // 设置最大时间
                        axisLabel: {
                            formatter: function (value: number) {
                                const date = new Date(value);
                                return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
                            },
                            rotate: 30 // 旋转标签避免重叠
                        },
                    },
                    yAxis: {
                        type: 'value',
                        boundaryGap: [0, '100%'],
                        name: '人数',
                        minInterval: 1,
                        interval: 1500
                    },
                    dataZoom: [
                        {
                            type: 'inside',
                            start: 0,
                            end: 100,
                            xAxisIndex: 0,
                            zoomOnMouseWheel: true, // 启用鼠标滚轮缩放
                            moveOnMouseMove: true, // 启用鼠标移动平移
                            moveOnMouseWheel: false
                        },
                        {
                            type: 'slider',
                            start: 0,
                            end: 100,
                            xAxisIndex: 0,
                            height: 30,
                            bottom: 10,
                            borderColor: '#ccc',
                            fillerColor: 'rgba(24, 144, 255, 0.2)',
                            handleStyle: {
                                color: '#1890ff'
                            },
                            textStyle: {
                                color: '#666'
                            }
                        }
                    ],
                    series: [
                        {
                            name: '观看人数',
                            type: 'line',
                            smooth: true,
                            symbol: 'circle',
                            symbolSize: 4,
                            sampling: 'lttb',
                            itemStyle: {
                                color: '#1890ff'
                            },
                            areaStyle: {
                                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                    {offset: 0, color: 'rgba(24, 144, 255, 0.3)'},
                                    {offset: 1, color: 'rgba(24, 144, 255, 0.05)'}
                                ])
                            },
                            data: data,
                            connectNulls: true // 连接空值
                        }
                    ]
                };

                chart.setOption(option);
            }
        };

        // 观众来源图表
        const initUserSourceChart = () => {
            if (userSourceChartRef.current) {
                const existingInstance = echarts.getInstanceByDom(userSourceChartRef.current);
                if (existingInstance) {
                    existingInstance.dispose();
                }

                userSourceChart = echarts.init(userSourceChartRef.current);

                if (!userSourceLiveData || userSourceLiveData.length === 0) {
                    console.warn('观众来源数据为空');
                    return;
                }

                const data = userSourceLiveData.map((item: any) => ({
                    name: item.province,
                    value: item.ratio,
                    count: item.count
                }));

                const option = {
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'shadow'
                        },
                        formatter: function (params: any) {
                            const item = params[0];
                            return `${item.name}<br/>人数: ${item.data.count}人<br/>占比: ${item.value}%`;
                        }
                    },
                    grid: {
                        left: '3%',
                        right: '8%',
                        bottom: '3%',
                        top: '3%',
                        containLabel: true
                    },
                    xAxis: {
                        type: 'value',
                        show: false,
                        axisLine: {
                            show: false
                        },
                        axisTick: {
                            show: false
                        },
                        splitLine: {
                            show: false
                        },
                        axisLabel: {
                            show: false
                        }
                    },
                    yAxis: {
                        type: 'category',
                        data: data.map((item: any) => item.name),
                        axisLine: {
                            show: false
                        },
                        axisTick: {
                            show: false
                        },
                        axisLabel: {
                            color: '#666',
                            fontSize: 12
                        },
                        inverse: true
                    },
                    series: [
                        {
                            type: 'bar',
                            data: data.map((item: any) => ({
                                value: item.value,
                                count: item.count
                            })),
                            itemStyle: {
                                color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                                    {offset: 0, color: '#40a9ff'},
                                    {offset: 1, color: '#1890ff'}
                                ]),
                                borderRadius: [0, 4, 4, 0]
                            },
                            barWidth: '50%',
                            label: {
                                show: true,
                                position: 'right',
                                color: '#666',
                                fontSize: 11,
                                formatter: function(params: any) {
                                    return `${params.value}%`;
                                }
                            }
                        }
                    ]
                };

                userSourceChart.setOption(option);
            }
        };

        // 观众时长分析图表
        const initMarketAnalysisChart = () => {
            if (marketAnalysisChartRef.current) {
                const existingInstance = echarts.getInstanceByDom(marketAnalysisChartRef.current);
                if (existingInstance) {
                    existingInstance.dispose();
                }

                marketAnalysisChart = echarts.init(marketAnalysisChartRef.current);

                if (!userMarketAnalysisLiveData) {
                    console.warn('观众时长分析数据为空');
                    return;
                }

                const { live, record } = userMarketAnalysisLiveData;

                const categories = ['0-5分钟', '5-10分钟', '10-30分钟', '30-60分钟', '>60分钟'];
                const liveData = [
                    live?.zeroToFiveMin || 0,
                    live?.fiveToTenMin || 0,
                    live?.tenToThirtyMin || 0,
                    live?.thirtyToSixtyMin || 0,
                    live?.overSixtyMin || 0
                ];
                const recordData = record ? [
                    record?.zeroToFiveMin || 0,
                    record?.fiveToTenMin || 0,
                    record?.tenToThirtyMin || 0,
                    record?.thirtyToSixtyMin || 0,
                    record?.overSixtyMin || 0
                ] : [];

                const option = {
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: {
                            type: 'shadow'
                        },
                        formatter: function (params: any) {
                            let result = params[0].name + '<br/>';
                            params.forEach((item: any) => {
                                result += `${item.marker} ${item.seriesName}: ${item.value}<br/>`;
                            });
                            return result;
                        }
                    },
                    legend: {
                        data: ['直播', '回放'],
                        top: 10,
                        right: 10
                    },
                    grid: {
                        left: '3%',
                        right: '4%',
                        bottom: '3%',
                        containLabel: true
                    },
                    xAxis: {
                        type: 'category',
                        data: categories,
                        axisLine: {
                            lineStyle: {
                                color: '#ddd'
                            }
                        },
                        axisLabel: {
                            color: '#666',
                            fontSize: 11
                        }
                    },
                    yAxis: {
                        type: 'value',
                        // name: '人数',
                        axisLine: {
                            show: false
                        },
                        axisTick: {
                            show: false
                        },
                        splitLine: {
                            lineStyle: {
                                color: '#f0f0f0'
                            }
                        },
                        axisLabel: {
                            color: '#666',
                            fontSize: 11
                        },
                        nameTextStyle: {
                            color: '#666',
                            fontSize: 11
                        }
                    },
                    series: [
                        {
                            name: '直播',
                            type: 'bar',
                            data: liveData,
                            itemStyle: {
                                color: '#1890ff'
                            },
                            barWidth: '35%'
                        },
                        record ? {
                            name: '回放',
                            type: 'bar',
                            data: recordData,
                            itemStyle: {
                                color: '#52c41a'
                            },
                            barWidth: '35%'
                        } : null
                    ].filter(Boolean)
                };

                marketAnalysisChart.setOption(option);
            }
        };

        // 延迟初始化确保 DOM 已渲染
        const timer = setTimeout(() => {
            initChart();
            initMarketAnalysisChart();
            initUserSourceChart();
        }, 200);

        // 监听窗口大小变化
        const handleResize = () => {
            if (chart) {
                chart.resize();
            }
            if (marketAnalysisChart) {
                marketAnalysisChart.resize();
            }
            if (userSourceChart) {
                userSourceChart.resize();
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', handleResize);
            if (chart) {
                chart.dispose();
                chart = null;
            }
            if (marketAnalysisChart) {
                marketAnalysisChart.dispose();
                marketAnalysisChart = null;
            }
            if (userSourceChart) {
                userSourceChart.dispose();
                userSourceChart = null;
            }
        };
    }, [detailActiveTab, detailDrawerVisible, userTrendLiveData, userMarketAnalysisLiveData, userSourceLiveData]);

    useEffect(() => {
        if (!detailDrawerVisible || !currentRoomId) return;

        const fetchData = async () => {
            if (detailActiveTab === 'liveData') {
                await Promise.all([
                    await getDetailLists({
                        body: {
                            roomId: currentRoomId,
                        },
                        onSuccess: (res: any) => {
                            setCurrentLiveData(res?.data || {});
                        },
                        onFail: (err: any) => {
                            message?.error(err.msg)
                        },
                    }),
                    await getStatDetailLists({
                        body: {
                            roomId: currentRoomId,
                        },
                        onSuccess: (res: any) => {
                            setStatLiveData(res?.data || {});
                        },
                        onFail: (err: any) => {
                            message?.error(err.msg)
                        },
                    }),
                    await getUserTrendLists({
                        body: {
                            roomId: currentRoomId,
                        },
                        onSuccess: (res: any) => {
                            setUserTrendLiveData(res?.data || {});
                        },
                        onFail: (err: any) => {
                            message?.error(err.msg)
                        },
                    }),
                    getUserMarketAnalysisLists({
                        body: {roomId: currentRoomId},
                        onSuccess: (res: any) => setUserMarketAnalysisLiveData(res?.data || {}),
                        onFail: (err: any) => message?.error(err.msg),
                    }),
                    getUserSourceLists({
                        body: {roomId: currentRoomId},
                        onSuccess: (res: any) => setUserSourceLiveData(res?.data || []),
                        onFail: (err: any) => message?.error(err.msg),
                    }),
                    await getUserCommentLists({
                        body: {
                            roomId: currentRoomId,
                        },
                        onSuccess: (res: any) => {
                            setUserCommentLiveData(res?.data || {});
                        },
                        onFail: (err: any) => {
                            message?.error(err.msg)
                        },
                    })
                ]);
            } else if (detailActiveTab === 'viewData') {
                await getUserDetailLists({
                    body: {
                        roomId: currentRoomId,
                        pageNo: 1,
                        pageSize: 10
                    },
                    onSuccess: (res: any) => {
                        setUserDetailLiveData(res?.data || {});
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                })
            } else if (detailActiveTab === 'liveConfig') {
                await getChannelListData();
                await getLiveConfigData({
                    body: {
                        roomId: currentRoomId,
                    },
                    onSuccess: (res: any) => {
                        const data = res?.data || {};
                        if (data.gmtLivePlanStart) {
                            data.gmtLivePlanStart = dayjs(data.gmtLivePlanStart);
                        }
                        if (data.liveHeadImage) {
                            setCoverImage1(data.liveHeadImage);
                        }
                        // 设置观看奖励状态
                        setGiftType(data.giftStatus);
                        // 设置观看方式状态
                        setSeeType(data.seeType || 1);
                        // 设置规则数据
                        if (data.giftRule && data.giftRule.length > 0) {
                            setGiftRules(data.giftRule);
                        }
                        form1?.setFieldsValue(data);
                        setCurrentLiveType(data.liveType);
                        if (data.materialId && data.materialId !== 0) {
                            setMaterialConfigured(true);
                        }
                        form1?.setFieldValue('anchorName', data?.anchorName);
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                })
                await getMarketList({
                    body: {
                        pageNo: 1,
                        pageSize: 10
                    },
                    onSuccess: (res: any) => {
                        console.log(res)
                        setMarketData(res?.data || {});
                        setRuleList(res?.data?.list || []);
                        setRulePagination({
                            pageNo: res?.data?.pageNum || 1,
                            pageSize: res?.data?.pageSize || 10,
                            total: res?.data?.total || 0
                        });
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                })
            } else if (detailActiveTab === 'comments') {
                await getCommentList({
                    body: {
                        roomId: currentRoomId,
                        pageNo: commentPagination.pageNo,
                        pageSize: commentPagination.pageSize
                    },
                    onSuccess: (res: any) => {
                        setCommentList(res?.data?.list || []);
                        setCommentPagination({
                            pageNo: res?.data?.pageNum || 1,
                            pageSize: res?.data?.pageSize || 10,
                            total: res?.data?.total || 0
                        });
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                })
            } else if (detailActiveTab === "goods") {
                await getRewardList({
                   body:{
                       roomId: currentRoomId,
                       pageNo: rewardPagination.pageNo,
                       pageSize: rewardPagination.pageSize,
                       inviteCode: rewardSearch.inviteCode,
                       phone: rewardSearch.phone
                   },
                    onSuccess:(res:any)=>{
                        setRewardList(res?.data?.list || []);
                        setRewardPagination({
                            pageNo: res?.data?.pageNum || 1,
                            pageSize: res?.data?.pageSize || 10,
                            total: res?.data?.total || 0
                        });
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                })
                await getRewardProgress({
                    body:{
                        roomId: currentRoomId,
                    },
                    onSuccess: (res: any) => {
                        setRewardProgress(res?.data || {});
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                })
            }
        };

        fetchData();
    }, [detailActiveTab, detailDrawerVisible, currentRoomId]);


    const liveDetail = async (record: any) => {
        setCurrentRoomId(record);

        setDetailDrawerVisible(true);

    }

    /**
     * tab3 保存直播间配置数据
     */
    const onFinish1 = async (values: any) => {
        const formattedValues = {...values};

        if (values.gmtLivePlanStart) {
            formattedValues.gmtLivePlanStart = values.gmtLivePlanStart.format('YYYY-MM-DD HH:mm:ss');
        }
        const submitData = {
            anchorId: 0,
            anchorPhone: "",
            anchorName: "",
            materialId: 0,
            password: "",
            ...formattedValues,
            giftRule: giftRule.map((rule: any, index: number) => ({
                id: rule.marketingRuleId,
                marketingRuleId: rule.marketingRuleId,
                upCount: rule.upCount,
                downCount: rule.downCount,
            })),
        };
        await saveLiveConfigData({
            body: submitData,
            onSuccess: async (res: any) => {
                message?.success(res?.msg);
                await getLiveConfigData({
                    body: {
                        roomId: currentRoomId,
                    },
                    onSuccess: (res: any) => {
                        const data = res?.data || {};
                        if (data.gmtLivePlanStart) {
                            data.gmtLivePlanStart = dayjs(data.gmtLivePlanStart);
                        }
                        if (data.liveHeadImage) {
                            setCoverImage1(data.liveHeadImage);
                        }
                        // 设置观看奖励状态
                        setGiftType(data.giftStatus);
                        // 设置规则数据
                        if (data.giftRule && data.giftRule.length > 0) {
                            setGiftRules(data.giftRule);
                        }
                        form1?.setFieldsValue(data);
                        setCurrentLiveType(data.liveType);
                        if (data.materialId && data.materialId !== 0) {
                            setMaterialConfigured(true);
                        }
                    },
                    onFail: (err: any) => {
                        message?.error(err.msg)
                    },
                })
            },
            onFail: (err: any) => {
                message?.error(err.msg)
            },
        })
    }

    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');


    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>直播间列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    const formatDate = (date: any) => {
                        if (!date) return undefined;
                        if (date.format) {
                            return date.format('YYYY-MM-DD HH:mm:ss');
                        }
                        return date;
                    };

                    const searchParams = {...params};

                    if (Array.isArray(params.timeRange) && params.timeRange.length === 2) {
                        searchParams.startTime = formatDate(params.timeRange[0]);
                        searchParams.endTime = formatDate(params.timeRange[1]);
                        delete searchParams.timeRange;
                    }

                    if (liveId) {
                        searchParams.id = liveId;
                    }

                    return await getData(searchParams, sort, getLiveList);
                }}
                search={{
                    labelWidth: 'auto',
                    span: 8,
                }}
                pagination={{
                    current: pagination.pageNo,
                    pageSize: pagination.pageSize,
                    pageSizeOptions: ['10', '20', '50', '100', '500'],
                    showSizeChanger: true,
                    onChange: (page, pageSize) => {
                        setPagination({pageNo: page, pageSize});
                    },
                }}
                toolBarRender={() => [
                    <Button type="primary" onClick={createLive}>
                        创建直播间
                    </Button>,

                ]}
            />
            <Drawer
                title={<Title>创建直播间</Title>}
                open={drawerOpen}
                destroyOnHidden={true}
                forceRender={true}
                onClose={handleCancel}
                width="100%"
                footer={[
                    <div style={{display: "flex", justifyContent: "center"}}>
                        <Button onClick={handleCancel} style={{marginRight: 10}}>
                            返回
                        </Button>
                        <Button type="primary" onClick={form?.submit}>
                            确定
                        </Button>
                    </div>

                ]}
            >
                <Form
                    name="basic"
                    labelCol={{span: 5}}
                    wrapperCol={{span: 20}}
                    style={{maxWidth: 500}}
                    form={form}
                    onFinish={onFinish}
                    autoComplete="off"
                >
                    <Form.Item
                        label="直播类型"
                        name="liveType"
                        rules={[{required: true, message: '请选择直播类型!'}]}
                        initialValue={1}
                    >
                        <Select options={[{label: "视频直播", value: 1}, {label: "图片直播", value: 2}]}
                                placeholder="请选择直播类型" allowClear={true}/>
                    </Form.Item>
                    <Form.Item
                        label="直播间名称"
                        name="title"
                        rules={[{required: true, message: '请输入直播间名称!'}]}
                    >
                        <Input placeholder="请输入直播间名称" allowClear={true}/>
                    </Form.Item>

                    <Form.Item
                        label="时间类型"
                        name="timeType"
                        rules={[{required: true, message: '请选择时间类型!'}]}
                        initialValue={1}
                    >
                        <Select options={[{label: "开播时间", value: 1}, {label: "倒计时", value: 2}]}
                                placeholder="请选择时间类型" allowClear={true}/>
                    </Form.Item>
                    <Form.Item
                        label="开始时间"
                        name="gmtLivePlanStart"
                        rules={[{required: true, message: '请输入开始时间!'}]}
                    >
                        <DatePicker format="YYYY-MM-DD HH:mm:ss" showTime style={{width: "100%"}}
                                    placeholder="请选择开始时间" allowClear={true}/>
                    </Form.Item>
                    <Form.Item
                        label="直播间封面"
                        name="liveHeadImage"
                        rules={[{required: true, message: '请选择直播间封面!'}]}
                    >
                        <div className={styles.uploadWrapper}>
                            <Upload
                                {...uploadProps}
                                onChange={(info) => {
                                    if (info.file.status === 'done' && info.file.originFileObj) {
                                        const hideLoading = message.loading('上传中...', 0);
                                        setUploading(true);
                                        const formData = new FormData();
                                        formData.append('file', info.file.originFileObj);
                                        formData.append('type', 'image');

                                        uploadImage({
                                            body: formData,
                                            onSuccess: (res) => {
                                                if (res?.code === 200 && res?.data) {
                                                    const imageUrl = res.data;
                                                    setCoverImage(imageUrl);
                                                    form.setFieldValue('liveHeadImage', imageUrl);
                                                    message.success('封面图片上传成功');
                                                } else {
                                                    message.error('上传失败');
                                                }
                                            },
                                            onFail: (res) => {
                                                message.error('封面图片上传失败：' + res?.msg);
                                            },
                                            onFinally: () => {
                                                hideLoading();
                                                setUploading(false);
                                            }
                                        });
                                    } else if (info.file.status === 'error') {
                                        message.error('上传失败');
                                        setUploading(false);
                                    } else if (info.file.status === 'removed') {
                                        setCoverImage(undefined);
                                        form.setFieldValue('liveHeadImage', undefined);
                                    }
                                }}
                                showUploadList={false}
                            >
                                <div className={styles.uploadArea}>
                                    {uploading ? (
                                        <div style={{textAlign: 'center', color: '#4096ff'}}>
                                            <div style={{fontSize: '14px'}}>上传中...</div>
                                        </div>
                                    ) : coverImage ? (
                                        <img src={coverImage} alt="直播间封面"
                                             style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
                                    ) : (
                                        <div style={{textAlign: 'center'}}>
                                            <PlusOutlined className={styles.uploadIcon}/>
                                            <div style={{fontSize: '12px', color: '#999', marginTop: '8px'}}>选择图片
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </Upload>

                        </div>
                        <div className={styles.uploadInfo}>推荐尺寸：1000*562 支持JPG、PNG格式，&lt;10M</div>

                    </Form.Item>
                    <Form.Item
                        label="所属频道"
                        name="channelId"
                        rules={[{required: true, message: '请选择所属频道!'}]}
                    >
                        <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                            <Select
                                style={{width: '200px'}}
                                options={channelList}
                                placeholder="请选择所属频道"
                                allowClear={true}
                                showSearch
                                filterOption={(input: any, option: any) =>
                                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                }
                                optionFilterProp="label"
                                value={form.getFieldValue('channelId')}
                                onChange={(value) => {
                                    const selected = liveAccount?.find((item: any) => item.id === value);
                                    setSelectedChannel(selected || null);
                                }}
                            />
                            <Button type="primary" onClick={() => {
                                setSelectedChannel(liveAccount?.find((item: any) => item.id === form.getFieldValue('channelId')) || null);
                                openChannelModal();
                            }}>
                                选择频道
                            </Button>
                        </div>
                    </Form.Item>

                    <Form.Item
                        label="观看方式"
                        name="seeType"
                        rules={[{required: true, message: '请选择观看方式!'}]}
                        initialValue={1}
                    >
                        <Select options={[{label: "公开", value: 1}, {label: "加密", value: 2}]}
                                placeholder="请选择观看方式" allowClear={true} onChange={changeSeeType}/>
                    </Form.Item>

                    {seeType === 2 && <Form.Item
                        label="加密密码"
                        name="password"
                        rules={seeType === 2 ? [{required: true, message: '请输入密码!'}] : []}
                    >
                        <Input
                            placeholder="请设置6位数密码" allowClear={true}/>
                    </Form.Item>}
                    <Form.Item
                        label="回放方式"
                        name="recordFlag"
                        rules={[{required: true, message: '请选择回放方式!'}]}
                        initialValue={1}
                    >
                        <Select options={[{label: "回放", value: 1}, {label: "不回放", value: 0}]}
                                placeholder="请选择回放方式" allowClear={true}/>
                    </Form.Item>
                    <Form.Item
                        label="开播账号"
                        name="anchorName"
                    >
                        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                            <Input
                                readOnly
                                value={form.getFieldValue('anchorName') || '请选择开播账号'}
                                style={{width: '200px', backgroundColor: '#f5f5f5'}}
                            />
                            <Button type="primary" onClick={openAnchorModal}>
                                选择开播账号
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            </Drawer>

            <Modal
                title="选择开播账号"
                open={anchorModalVisible}
                onCancel={closeAnchorModal}
                footer={[
                    <div style={{display: 'flex', justifyContent: 'space-between', width: '100%'}}>
                        <a href="/otherSetting/liveAccount" style={{color: '#3b6df6'}}>
                            前往开播账号管理
                        </a>
                        <div>
                            <Button key="back" onClick={closeAnchorModal}>
                                不选择
                            </Button>
                            <Button key="submit" type="primary" style={{marginLeft: '8px'}} onClick={confirmSelectAnchor}
                                    disabled={!selectedAnchor}>
                                确定
                            </Button>
                        </div>
                    </div>
                ]}
                width={800}
            >
                <div style={{marginBottom: '16px', display: 'flex', gap: '8px'}}>
                    <Input
                        placeholder="请输入开播账号"
                        value={anchorSearchText}
                        onChange={(e) => setAnchorSearchText(e.target.value)}
                        style={{width: '200px'}}
                    />
                    <Button type="primary" onClick={handleAnchorSearch}>
                        搜索
                    </Button>
                    <Button onClick={resetAnchorSearch}>
                        重置
                    </Button>
                </div>

                <table style={{width: '100%', borderCollapse: 'collapse'}}>
                    <thead>
                    <tr style={{backgroundColor: '#fafafa'}}>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}></th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>账号ID</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>开播账号</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>账号状态</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>手机号码</th>
                    </tr>
                    </thead>
                    <tbody>
                    {anchorList.map((item) => (
                        <tr
                            key={item.id}
                            onClick={() => handleSelectAnchor(item)}
                            style={{
                                cursor: 'pointer',
                                backgroundColor: selectedAnchor?.id === item.id ? '#e6f7ff' : 'transparent',
                                '&:hover': {backgroundColor: '#f5f5f5'},
                            }}
                        >
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>
                                <input
                                    type="radio"
                                    checked={selectedAnchor?.id === item.id}
                                    onChange={() => handleSelectAnchor(item)}
                                />
                            </td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.id}</td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.username}</td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>
                                {item.status === 0 ? '闲置' : '使用中'}
                            </td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>
                                {item.phone || '/'}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>

                <div style={{marginTop: '16px', textAlign: 'right'}}>
                    <span>共 {anchorPagination.total} 条</span>
                    <div style={{display: 'inline-block', marginLeft: '16px'}}>
                        {Array.from({length: Math.ceil(anchorPagination.total / anchorPagination.pageSize)}, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => getAnchorListData(page, anchorSearchText)}
                                style={{
                                    margin: '0 4px',
                                    padding: '4px 12px',
                                    border: page === anchorPagination.pageNo ? '1px solid #1890ff' : '1px solid #d9d9d9',
                                    backgroundColor: page === anchorPagination.pageNo ? '#1890ff' : 'white',
                                    color: page === anchorPagination.pageNo ? 'white' : '#666',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                }}
                            >
                                {page}
                            </button>
                        ))}
                    </div>
                </div>
            </Modal>

            {/* 选择频道弹窗 */}
            <Modal
                title="选择频道"
                open={channelModalVisible}
                onCancel={closeChannelModal}
                footer={[
                    <div style={{display: 'flex', justifyContent: 'flex-end', width: '100%', gap: '8px'}}>
                        <Button key="back" onClick={closeChannelModal}>
                            不选择
                        </Button>
                        <Button key="submit" type="primary" onClick={confirmSelectChannel}
                                disabled={!selectedChannel}>
                            确定
                        </Button>
                    </div>
                ]}
                width={600}
            >
                <div style={{marginBottom: '16px', textAlign: 'left'}}>
                    <Button type="primary" onClick={openAddChannelModal}>
                        添加频道
                    </Button>
                </div>
                <div style={{maxHeight: '400px', overflowY: 'auto'}}>
                    <table style={{width: '100%', borderCollapse: 'collapse'}}>
                        <thead>
                        <tr style={{backgroundColor: '#fafafa'}}>
                            <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}></th>
                            <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>频道ID</th>
                            <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>频道名称</th>
                            <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>引用次数</th>
                            <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>操作</th>
                        </tr>
                        </thead>
                        <tbody>
                        {(liveAccount || []).map((item: any) => (
                            <tr
                                key={item.id}
                                onClick={() => setSelectedChannel(item)}
                                style={{
                                    cursor: 'pointer',
                                    backgroundColor: selectedChannel?.id === item.id ? '#e6f7ff' : 'transparent',
                                }}
                            >
                                <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>
                                    <input
                                        type="radio"
                                        checked={selectedChannel?.id === item.id}
                                        onChange={() => setSelectedChannel(item)}
                                    />
                                </td>
                                <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.id}</td>
                                <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.channelName}</td>
                                <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.channelUse || 0}</td>
                                <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>
                                    <span style={{color: '#1890ff', cursor: 'pointer', marginRight: '12px'}}
                                          onClick={(e) => {
                                              e.stopPropagation();
                                              editChannel(item);
                                          }}>修改</span>
                                    <span style={{color: '#f5222d', cursor: 'pointer'}}
                                          onClick={(e) => {
                                              e.stopPropagation();
                                              handleDeleteChannel(item.id);
                                          }}>删除</span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
                <div style={{marginTop: '16px', textAlign: 'right'}}>
                        <span>共 {channelPagination.total} 条</span>
                        <div style={{display: 'inline-block', marginLeft: '16px'}}>
                            {Array.from({length: Math.ceil(channelPagination.total / channelPagination.pageSize)}, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => getChannelListData(page, channelPagination.pageSize)}
                                    style={{
                                        margin: '0 4px',
                                        padding: '4px 12px',
                                        border: page === channelPagination.pageNo ? '1px solid #1890ff' : '1px solid #d9d9d9',
                                        backgroundColor: page === channelPagination.pageNo ? '#1890ff' : 'white',
                                        color: page === channelPagination.pageNo ? 'white' : '#666',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                    }}
                                >
                                    {page}
                                </button>
                            ))}
                        </div>
                    </div>
            </Modal>

            {/* 频道编辑弹窗 */}
            <Modal
                title={editingChannel ? "修改频道" : "添加频道"}
                open={channelEditModalVisible}
                onCancel={closeChannelEditModal}
                onOk={saveChannelEdit}
                width={500}
            >
                <Form form={channelForm} layout="vertical" style={{marginTop: 20}}>
                    <Form.Item name="id" hidden>
                        <Input/>
                    </Form.Item>
                    <Form.Item
                        label="频道名称"
                        name="channelName"
                        rules={[{required: true, message: '请输入频道名称'}]}
                    >
                        <Input placeholder="请输入频道名称"/>
                    </Form.Item>
                </Form>
            </Modal>

            {/* 选择规则弹窗 */}
            <Modal
                title="观看奖励规则"
                open={ruleModalVisible}
                onCancel={closeRuleModal}
                footer={[
                    <div style={{display: 'flex', justifyContent: 'space-between', width: '100%'}}>
                        <a href="/marketingManager/marketing" style={{color: '#3b6df6'}}>
                            前往观看奖励配置
                        </a>
                        <div>
                            <Button key="back" onClick={closeRuleModal} style={{marginRight: '10px'}}>
                                取消
                            </Button>
                            <Button key="submit" type="primary" onClick={confirmSelectRule}
                                    disabled={!selectedRule}>
                                确定
                            </Button>
                        </div>
                    </div>
                ]}
                width={800}
            >
                <table style={{width: '100%', borderCollapse: 'collapse'}}>
                    <thead>
                    <tr style={{backgroundColor: '#fafafa'}}>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}></th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>奖励ID</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>参与时长</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>单份奖励</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>奖励类型</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>发放方式</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>奖励数量</th>
                        <th style={{padding: '8px', textAlign: 'left', borderBottom: '1px solid #e8e8e8'}}>奖励总量</th>
                    </tr>
                    </thead>
                    <tbody>
                    {ruleList.map((item) => (
                        <tr
                            key={item.id}
                            onClick={() => handleSelectRule(item)}
                            style={{
                                cursor: 'pointer',
                                backgroundColor: selectedRule?.id === item.id ? '#e6f7ff' : 'transparent',
                            }}
                        >
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>
                                <input
                                    type="radio"
                                    checked={selectedRule?.id === item.id}
                                    onChange={() => handleSelectRule(item)}
                                    style={{cursor: 'pointer'}}
                                />
                            </td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.id}</td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.waitTime}分钟</td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.giftNum}</td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>积分</td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>等分</td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.giftCount}个</td>
                            <td style={{padding: '8px', borderBottom: '1px solid #e8e8e8'}}>{item.giftTotal}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>

                <div style={{marginTop: '16px', textAlign: 'right'}}>
                    <span>共 {rulePagination.total} 条</span>
                    <div style={{display: 'inline-block', marginLeft: '16px'}}>
                        {Array.from({length: Math.ceil(rulePagination.total / rulePagination.pageSize)}, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => {
                                    const newPagination = {...rulePagination, pageNo: page};
                                    setRulePagination(newPagination);
                                    // 调用接口获取对应页的数据
                                    getMarketList({
                                        body: {
                                            pageNo: page,
                                            pageSize: rulePagination.pageSize
                                        },
                                        onSuccess: (res: any) => {
                                            setRuleList(res?.data?.list || []);
                                        },
                                        onFail: (err: any) => {
                                            message?.error(err.msg)
                                        },
                                    });
                                }}
                                style={{
                                    margin: '0 4px',
                                    padding: '4px 12px',
                                    border: page === rulePagination.pageNo ? '1px solid #1890ff' : '1px solid #d9d9d9',
                                    backgroundColor: page === rulePagination.pageNo ? '#1890ff' : 'white',
                                    color: page === rulePagination.pageNo ? 'white' : '#666',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                }}
                            >
                                {page}
                            </button>
                        ))}
                    </div>
                </div>
            </Modal>

            {/* 创建成功抽屉 */}
            <Drawer
                title={<Title>直播间创建成功</Title>}
                open={successModalVisible}
                onClose={() => setSuccessModalVisible(false)}
                width="100%"
                closable={true}
            >
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                    <CheckCircleOutlined style={{fontSize: '64px', color: '#52c41a', marginBottom: '16px'}}/>
                    <h2 style={{fontSize: '20px', fontWeight: 'bold', marginBottom: '24px'}}>直播间创建成功</h2>
                    <div style={{display: 'flex', gap: '12px', marginBottom: '24px'}}>
                        <Button type="primary" onClick={() => {
                            setSuccessModalVisible(false);
                            setDrawerOpen(true);
                        }}>
                            直播间设置
                        </Button>
                        <Button onClick={() => setSuccessModalVisible(false)}>
                            去开播
                        </Button>
                        <Button onClick={() => setSuccessModalVisible(false)}>
                            直播间列表
                        </Button>
                    </div>

                    <div style={{paddingTop: '24px', width: '100%', paddingLeft: "70%"}}>
                        <div style={{display: 'flex', alignItems: 'center', marginBottom: '16px'}}>
                            <span style={{
                                width: '100px',
                                color: '#000',
                                textAlign: 'left',
                                marginRight: '12px',
                                fontSize: "16px"
                            }}>直播码</span>
                            <span style={{fontWeight: 'bold'}}>{successData.roomCode}</span>
                        </div>
                        <div style={{display: 'flex', alignItems: 'center', marginBottom: '16px'}}>
                            <span style={{
                                width: '100px',
                                color: '#000',
                                textAlign: 'left',
                                marginRight: '12px',
                                fontSize: "16px"
                            }}>推流地址</span>
                            <div style={{display: 'flex', alignItems: 'center', gap: '12px', flex: 1}}>
                                <Input style={{width: '300px'}} value={successData.pushUrl} readOnly/>
                                <Button
                                    icon={<CopyOutlined/>}
                                    onClick={() => {
                                        navigator.clipboard.writeText(successData.pushUrl);
                                        message?.success('复制成功');
                                    }}
                                >
                                    复制
                                </Button>
                            </div>
                        </div>
                        <div style={{display: 'flex', alignItems: 'flex-start'}}>
                            <span style={{
                                width: '100px',
                                color: '#000',
                                textAlign: 'left',
                                marginRight: '12px',
                                fontSize: "16px"
                            }}>直播间二维码</span>
                            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
                                <QRCode value={successData?.roomCode || ''}/>
                                <div style={{fontSize: '12px', color: '#999', marginTop: '8px'}}>APP内扫码进入直播间
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Drawer>

            {/* 直播详情抽屉 */}
            <Drawer
                title={<Title>直播间管理</Title>}
                open={detailDrawerVisible}
                onClose={() => setDetailDrawerVisible(false)}
                width="100%"
                destroyOnHidden={true}
                style={{overflow: 'hidden'}}
            >
                {currentLiveData && (
                    <div style={{
                        height: '100%',
                        minHeight: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '20px',
                        boxSizing: 'border-box'
                    }}>
                        {/* 顶部信息区域 - 固定 */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: '24px',
                            flexShrink: 0
                        }}>
                            <div style={{display: 'flex', gap: '16px'}}>
                                {/* 封面图片 */}
                                <div style={{
                                    width: '180px',
                                    height: '100px',
                                    backgroundColor: '#f0f0f0',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {currentLiveData.liveHeadImage ? (
                                        <img
                                            src={currentLiveData.liveHeadImage}
                                            alt="封面"
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                borderRadius: '8px',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    ) : (
                                        <span style={{color: '#999'}}>暂无封面</span>
                                    )}
                                </div>
                                {/* 直播间基本信息 */}
                                <div style={{flex: 1}}>
                                    <div style={{
                                        marginBottom: '8px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <span style={{fontWeight: 'bold', fontSize: '16px'}}>
                                            【{currentLiveData.id || '000000'}】{currentLiveData.title || '直播间标题'}
                                        </span>
                                        <span style={{
                                            backgroundColor: '#52c41a',
                                            color: '#fff',
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            fontSize: '12px'
                                        }}>
                                            {currentLiveData.liveStatus === 0 && '未开始' || currentLiveData.liveStatus === 1 && '直播中' || currentLiveData.liveStatus === 2 && '已结束' || currentLiveData.liveStatus === 3 && '主播正在路上'}
                                        </span>
                                    </div>
                                    <div style={{fontSize: '14px', color: '#666', marginBottom: '4px'}}>
                                        开播类型：{currentLiveData.liveType === 1 ? '直播' : '伪直播'}
                                        <span style={{marginLeft: '16px'}}>直播码：{currentLiveData.roomCode}</span>
                                    </div>
                                    <div style={{fontSize: '14px', color: '#666', marginBottom: '4px'}}>
                                        开播权限：{currentLiveData.anchorUsername || '-'}({currentLiveData.anchorPhone || '-'})
                                    </div>
                                    <div style={{fontSize: '14px', color: '#666', marginBottom: '4px'}}>
                                        是否回放：{currentLiveData.recordFlag === 1 ? '是' : '否'}
                                    </div>
                                    <div style={{fontSize: '14px', color: '#666'}}>
                                        开播时段：{currentLiveData.startTime || '-'} - {currentLiveData.endTime || '/'} ({currentLiveData.time || 0}分钟)
                                    </div>
                                </div>
                            </div>
                            {/* 右侧操作区 */}
                            {/*<div style={{display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end'}}>*/}
                            {/*    <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>*/}
                            {/*        <span style={{fontSize: '14px', color: '#666'}}>推流地址</span>*/}
                            {/*        <Input*/}
                            {/*            value={currentLiveData.pushUrl || ''}*/}
                            {/*            readOnly*/}
                            {/*            style={{width: '300px'}}*/}
                            {/*        />*/}
                            {/*        <Button*/}
                            {/*            onClick={() => {*/}
                            {/*                if (currentLiveData.pushUrl) {*/}
                            {/*                    navigator.clipboard.writeText(currentLiveData.pushUrl);*/}
                            {/*                    message?.success('复制成功');*/}
                            {/*                }*/}
                            {/*            }}*/}
                            {/*        >*/}
                            {/*            复制*/}
                            {/*        </Button>*/}
                            {/*        <Tooltip title={currentLiveData.liveStatus === 0 ? '直播未开始' : currentLiveData.liveStatus === 3 ? '直播未推流' : ''}>*/}
                            {/*            <Button type="primary" disabled={currentLiveData.liveStatus === 0 || currentLiveData.liveStatus === 3} hidden={currentLiveData.liveStatus === 2}>*/}
                            {/*                进入直播间*/}
                            {/*            </Button>*/}
                            {/*        </Tooltip>*/}
                            {/*    </div>*/}
                            {/*    <Button onClick={() => setShareModalVisible(true)}>分享</Button>*/}
                            {/*    <Button type="primary" danger hidden={currentLiveData.liveStatus !== 1}>下播</Button>*/}
                            {/*</div>*/}
                            {/* 右侧操作区 - 替换原有代码 */}
                            <div style={{display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end'}}>
                                <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                                    <span style={{fontSize: '14px', color: '#666'}}>推流地址</span>
                                    <Input
                                        value={currentLiveData.pushUrl || ''}
                                        readOnly
                                        style={{width: '300px'}}
                                    />
                                    <Button
                                        onClick={() => {
                                            if (currentLiveData.pushUrl) {
                                                navigator.clipboard.writeText(currentLiveData.pushUrl);
                                                message?.success('复制成功');
                                            }
                                        }}
                                    >
                                        复制
                                    </Button>

                                    {/* 进入直播间按钮 - 条件渲染 + 禁用 */}
                                    {(currentLiveData.liveStatus !== 2) && (
                                        <Tooltip
                                            title={
                                                currentLiveData.liveStatus === 0
                                                    ? '直播未开始'
                                                    : currentLiveData.liveStatus === 3
                                                        ? '直播未推流'
                                                        : ''
                                            }
                                        >
                                            <Button
                                                type="primary"
                                                disabled={currentLiveData.liveStatus === 0 || currentLiveData.liveStatus === 3}
                                                onClick={() => {
                                                    if (currentLiveData.pullUrl) {
                                                        setPlayerUrl(currentLiveData.pullUrl);
                                                        setPlayerModalVisible(true);
                                                    }
                                                }}
                                            >
                                                进入直播间
                                            </Button>
                                        </Tooltip>
                                    )}
                                </div>

                                <Button onClick={() => setShareModalVisible(true)}>分享</Button>

                                {/* 下播按钮 - 条件渲染 */}
                                {currentLiveData.liveStatus === 1 && (
                                    <Button
                                        type="primary"
                                        danger
                                        onClick={() => liveDetails(currentLiveData)}   // 使用你已有的下播函数
                                    >
                                        下播
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Tab区域 - 固定 */}
                        <div style={{flexShrink: 0}}>
                            <Tabs
                                activeKey={detailActiveTab}
                                onChange={setDetailActiveTab}
                                items={[
                                    {key: 'liveData', label: '直播数据'},
                                    {key: 'viewData', label: '观众数据'},
                                    {key: 'liveConfig', label: '直播间配置'},
                                    {key: 'comments', label: '评论审核'},
                                    {key: 'goods', label: '观看奖励'},
                                ]}
                            />
                        </div>

                        {/* Tab内容区域 - 可滚动 */}
                        <div style={{flex: 1, overflowY: 'auto', marginTop: '20px'}}>
                            {/* 直播数据Tab内容 */}
                            {detailActiveTab === 'liveData' && (
                                <div>
                                    {/* 数据卡片 */}
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(6, 1fr)',
                                        gap: '16px',
                                        marginBottom: '24px'
                                    }}>
                                        <Card size="small" title="热度(PV)" bordered={false}
                                              style={{textAlign: 'center'}}>
                                            <div style={{
                                                fontSize: '24px',
                                                fontWeight: 'bold',
                                                color: '#1890ff'
                                            }}>{statLiveData?.pv || 0}次
                                            </div>
                                        </Card>
                                        <Card size="small" title="观看人数(UV)" bordered={false}
                                              style={{textAlign: 'center'}}>
                                            <div style={{
                                                fontSize: '24px',
                                                fontWeight: 'bold',
                                                color: '#52c41a'
                                            }}>{statLiveData?.seeNumber || 0}人
                                            </div>
                                        </Card>
                                        <Card size="small" title="直播/在线时长" bordered={false}
                                              style={{textAlign: 'center'}}>
                                            <div style={{
                                                fontSize: '24px',
                                                fontWeight: 'bold',
                                                color: '#faad14'
                                            }}>{statLiveData?.liveTime || 0}分钟
                                            </div>
                                        </Card>
                                        <Card size="small" title="直播观众峰值" bordered={false}
                                              style={{textAlign: 'center'}}>
                                            <div style={{
                                                fontSize: '24px',
                                                fontWeight: 'bold',
                                                color: '#fa8c16'
                                            }}>{statLiveData?.maxSeeNumber || 0}人
                                            </div>
                                        </Card>
                                        <Card size="small" title="人均直播观看时长" bordered={false}
                                              style={{textAlign: 'center'}}>
                                            <div style={{
                                                fontSize: '24px',
                                                fontWeight: 'bold',
                                                color: '#eb2f96'
                                            }}>{statLiveData?.augSeeTime || 0}分钟
                                            </div>
                                        </Card>
                                        <Card size="small" title="人均回放观看时长" bordered={false}
                                              style={{textAlign: 'center'}}>
                                            <div style={{
                                                fontSize: '24px',
                                                fontWeight: 'bold',
                                                color: '#722ed1'
                                            }}>{statLiveData?.augSeeTimeBack || 0}分钟
                                            </div>
                                        </Card>
                                    </div>

                                    {/* 观众人数趋势图占位 */}
                                    <Card title="直播观众趋势" bordered={false} style={{marginBottom: '24px'}}>
                                        <div ref={chartRef} style={{height: '200px', width: '100%'}}/>
                                    </Card>

                                    {/* 底部三个图表 */}
                                    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px'}}>
                                        <Card title="观众时长分析" bordered={false}>
                                            <div
                                                ref={marketAnalysisChartRef}
                                                style={{
                                                    height: '240px',
                                                }}
                                            />
                                        </Card>
                                        <Card title="观众来源TOP" bordered={false}>
                                            <div
                                                ref={userSourceChartRef}
                                                style={{
                                                    height: '240px',
                                                }}
                                            />
                                        </Card>
                                        <Card title="观众评论TOP" bordered={false}>
                                            <Table
                                                dataSource={userCommentLiveData || []}
                                                pagination={false}
                                                rowKey="userId"
                                                size="small"
                                                columns={[
                                                    {
                                                        title: '排名',
                                                        key: 'rank',
                                                        width: 80,
                                                        render: (_: any, __: any, index: number) => (
                                                            <span>{index + 1}</span>
                                                        ),
                                                    },
                                                    {
                                                        title: 'ID',
                                                        dataIndex: 'userId',
                                                        key: 'userId',
                                                    },
                                                    {
                                                        title: '昵称',
                                                        dataIndex: 'nickName',
                                                        key: 'nickName',
                                                    },
                                                    {
                                                        title: '来源',
                                                        dataIndex: 'source',
                                                        key: 'source',
                                                    },
                                                    {
                                                        title: '评论次数',
                                                        dataIndex: 'commentCount',
                                                        key: 'commentCount',
                                                    },
                                                ]}
                                            />
                                        </Card>
                                    </div>
                                </div>
                            )}

                            {/* 观众数据Tab内容 */}
                            {detailActiveTab === 'viewData' && (
                                <div style={{marginTop: '20px'}}>
                                    <Card
                                        title="观众参与数据明细"
                                        bordered={false}
                                        extra={
                                            <Button type="primary" onClick={async () => {
                                                await getUserDetailExportLists({
                                                    body: {
                                                        roomId: currentRoomId,
                                                    },
                                                    onSuccess: (res: any) => {
                                                        message?.success(res?.msg);
                                                    },
                                                    onFail: (err: any) => {
                                                        message?.error(err.msg);
                                                    },
                                                })
                                            }}>
                                                导出
                                            </Button>
                                        }
                                    >
                                        <Table
                                            dataSource={userDetailLiveData?.list || []}
                                            pagination={{
                                                total: userDetailLiveData?.total || 0,
                                                pageSize: userDetailLiveData?.pageSize || 10,
                                                current: userDetailLiveData?.pageNo || 1,
                                                showSizeChanger: true,
                                                pageSizeOptions: ['10', '20', '50', '100', '500'],
                                                showTotal: (total: number) => `共 ${total} 条`,
                                                onChange: async (page: number, pageSize: number) => {
                                                    await getUserDetailLists({
                                                        body: {
                                                            roomId: currentRoomId,
                                                            pageNo: page,
                                                            pageSize: pageSize
                                                        },
                                                        onSuccess: (res: any) => {
                                                            setUserDetailLiveData(res?.data || {});
                                                        },
                                                        onFail: (err: any) => {
                                                            message?.error(err.msg)
                                                        },
                                                    });
                                                },
                                            }}
                                            rowKey="uid"
                                            size="small"
                                            columns={[
                                                {
                                                    title: '用户ID',
                                                    dataIndex: 'uid',
                                                },

                                                {
                                                    title: '手机号码',
                                                    dataIndex: 'phone',
                                                },
                                                {
                                                    title: '用户昵称',
                                                    dataIndex: 'nickname',
                                                },
                                                {
                                                    title: '首次进入时间',
                                                    dataIndex: 'firstEnterTime',
                                                },
                                                {
                                                    title: '最后退出时间',
                                                    dataIndex: 'lastExitTime',
                                                },
                                                {
                                                    title: '有效观看时长(分钟)',
                                                    dataIndex: 'viewTime',
                                                },
                                                {
                                                    title: '累计积分',
                                                    dataIndex: 'pointSum',
                                                },
                                                {
                                                    title: '奖励积分',
                                                    dataIndex: 'pointReward',
                                                },
                                                {
                                                    title: 'IP地址',
                                                    dataIndex: 'ipCode',
                                                },
                                                {
                                                    title: 'IP归属地区',
                                                    dataIndex: 'ipAddress',
                                                },
                                            ]}
                                        />
                                    </Card>
                                </div>
                            )}

                            {/* 直播间配置数据 */}
                            {detailActiveTab === 'liveConfig' && (
                                <>
                                    < Form
                                        name="liveConfigForm"
                                        labelCol={{span: 5}}
                                        wrapperCol={{span: 20}}
                                        style={{maxWidth: 500}}
                                        form={form1}
                                        onFinish={onFinish1}
                                        autoComplete="off"
                                    >
                                        <Form.Item
                                            name="id"
                                            hidden
                                        >
                                            <Input/>
                                        </Form.Item>
                                        <Form.Item
                                            label="直播类型"
                                            name="liveClass"
                                            rules={[{required: true, message: '请选择直播类型!'}]}
                                            initialValue={1}
                                        >
                                            <Select
                                                options={[{label: "视频直播", value: 1}, {label: "图片直播", value: 2}]}
                                                placeholder="请选择直播类型" allowClear={true} disabled={currentLiveData?.liveStatus === 1}/>
                                        </Form.Item>

                                        <Form.Item
                                            label="开播类型"
                                            name="liveType"
                                            rules={[{required: true, message: '请选择开播类型!'}]}
                                        >
                                                <Select options={[{label: "直播", value: 1}, {label: "伪直播", value: 2}]}
                                                        placeholder="请选择开播类型" allowClear={true}
                                                        onChange={(val) => setCurrentLiveType(val)}
                                                        disabled={currentLiveData?.liveStatus === 1}
                                                        />



                                        </Form.Item>
                                        {currentLiveType === 2 && (
                                            <Button style={{marginLeft: 100,marginBottom: "10px"}} type="primary" onClick={() => setMaterialModalVisible(true)}>
                                                素材库选择
                                            </Button>
                                        )}
                                        {materialConfigured && <span style={{marginLeft: 12, color: '#52c41a'}}>素材配置完成</span>}
                                        {form1.getFieldValue('materialName') && (
                                            <span style={{marginLeft: 12, color: '#666'}}>已选素材：{form1.getFieldValue('materialName')}</span>
                                        )}
                                        <Form.Item name="materialId" hidden>
                                            <Input/>
                                        </Form.Item>
                                        <Form.Item name="materialName" hidden>
                                            <Input/>
                                        </Form.Item>
                                        <Form.Item name="anchorId" hidden>
                                            <Input/>
                                        </Form.Item>
                                        <Form.Item name="anchorName" hidden>
                                            <Input/>
                                        </Form.Item>
                                        <Form.Item
                                            label="直播间名称"
                                            name="title"
                                            rules={[{required: true, message: '请输入直播间名称!'}]}
                                        >
                                            <Input placeholder="请输入直播间名称" allowClear={true} disabled={currentLiveData?.liveStatus === 1}/>
                                        </Form.Item>

                                        <Form.Item
                                            label="时间类型"
                                            name="timeType"
                                            rules={[{required: true, message: '请选择时间类型!'}]}
                                            initialValue={1}
                                        >
                                            <Select
                                                options={[{label: "开播时间", value: 1}, {label: "倒计时", value: 2}]}
                                                placeholder="请选择时间类型" allowClear={true} disabled={currentLiveData?.liveStatus === 1} />
                                        </Form.Item>
                                        
                                        <Form.Item
                                            label="开始时间"
                                            name="gmtLivePlanStart"
                                            rules={[{required: true, message: '请输入开始时间!'}]}
                                        >
                                            <DatePicker format="YYYY-MM-DD HH:mm:ss" showTime style={{width: "100%"}}
                                                        placeholder="请选择开始时间" allowClear={true} disabled={currentLiveData?.liveStatus === 1}/>
                                        </Form.Item>
                                        <Form.Item
                                            label="直播间封面"
                                            name="liveHeadImage"
                                        >
                                            <div className={styles.uploadWrapper}>
                                                <Upload
                                                    {...uploadProps}
                                                    disabled={currentLiveData?.liveStatus === 1}
                                                    onChange={(info) => {
                                                        if (info.file.status === 'done' && info.file.originFileObj) {
                                                            const hideLoading = message.loading('上传中...', 0);
                                                            setUploading(true);
                                                            const formData = new FormData();
                                                            formData.append('file', info.file.originFileObj);
                                                            formData.append('type', 'image');

                                                            uploadImage({
                                                                body: formData,
                                                                onSuccess: (res) => {
                                                                    if (res?.code === 200 && res?.data) {
                                                                        const imageUrl = res.data;
                                                                        setCoverImage1(imageUrl);
                                                                        form1.setFieldValue('liveHeadImage', imageUrl);
                                                                        message.success('封面图片上传成功');
                                                                    } else {
                                                                        message.error('上传失败');
                                                                    }
                                                                },
                                                                onFail: (res) => {
                                                                    message.error('封面图片上传失败：' + res?.msg);
                                                                },
                                                                onFinally: () => {
                                                                    hideLoading();
                                                                    setUploading(false);
                                                                }
                                                            });
                                                        } else if (info.file.status === 'error') {
                                                            message.error('上传失败');
                                                            setUploading(false);
                                                        } else if (info.file.status === 'removed') {
                                                            setCoverImage1('');
                                                            form1.setFieldValue('liveHeadImage', undefined);
                                                        }
                                                    }}
                                                    showUploadList={false}
                                                >
                                                    <div className={styles.uploadArea}>
                                                        {uploading ? (
                                                            <div style={{textAlign: 'center', color: '#4096ff'}}>
                                                                <div style={{fontSize: '14px'}}>上传中...</div>
                                                            </div>
                                                        ) : coverImage1 ? (
                                                            <img src={coverImage1} alt="直播间封面"
                                                                 style={{
                                                                     width: '100%',
                                                                     height: '100%',
                                                                     objectFit: 'cover'
                                                                 }}/>
                                                        ) : (
                                                            <div style={{textAlign: 'center'}}>
                                                                <PlusOutlined className={styles.uploadIcon}/>
                                                                <div style={{
                                                                    fontSize: '12px',
                                                                    color: '#999',
                                                                    marginTop: '8px'
                                                                }}>选择图片
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </Upload>

                                            </div>
                                            <div className={styles.uploadInfo}>推荐尺寸：1000*562
                                                支持JPG、PNG格式，&lt;10M
                                            </div>

                                        </Form.Item>
                                        <Form.Item
                                            label="所属频道"
                                            name="channelId"
                                            rules={[{required: true, message: '请选择所属频道!'}]}
                                        >
                                            <Select options={channelList} placeholder="请选择所属频道" allowClear={true}
                                                    showSearch
                                                    disabled={currentLiveData?.liveStatus === 1}
                                                    filterOption={(input: any, option: any) =>
                                                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                                    }
                                                    optionFilterProp="label"/>
                                        </Form.Item>

                                        <Form.Item
                                            label="观看方式"
                                            name="seeType"
                                            rules={[{required: true, message: '请选择观看方式!'}]}
                                            initialValue={1}
                                        >
                                            <Select options={[{label: "公开", value: 1}, {label: "加密", value: 2}]}
                                                    placeholder="请选择观看方式" allowClear={true}
                                                    onChange={changeSeeType}/>
                                        </Form.Item>

                                        {seeType === 2 && <Form.Item
                                            label="加密密码"
                                            name="password"
                                            rules={seeType === 2 ? [{required: true, message: '请输入密码!'}] : []}
                                        >
                                            <Input
                                                placeholder="请设置6位数密码" allowClear={true}/>
                                        </Form.Item>}
                                        <Form.Item
                                            label="回放方式"
                                            name="recordFlag"
                                            rules={[{required: true, message: '请选择回放方式!'}]}
                                            initialValue={1}
                                        >
                                            <Select options={[{label: "回放", value: 1}, {label: "不回放", value: 0}]}
                                                    placeholder="请选择回放方式" allowClear={true}/>
                                        </Form.Item>
                                        <Form.Item
                                            label="开播账号"
                                            name="anchorName"
                                        >
                                            <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                                                <Input
                                                    readOnly
                                                    value={form.getFieldValue('anchorName') || '请选择开播账号'}
                                                    style={{width: '200px', backgroundColor: '#f5f5f5'}}
                                                />
                                                <Button type="primary" onClick={openAnchorModal}>
                                                    选择开播账号
                                                </Button>
                                            </div>
                                        </Form.Item>
                                        <Form.Item
                                            label="防挂机"
                                            name="hookStatus"
                                            rules={[{required: true, message: '请选择是否开启防挂机!'}]}
                                        >
                                            <Select options={[{label: "未开启", value: 0}, {label: "已开启", value: 1}]}
                                                    placeholder="请选择是否开启防挂机" allowClear={true}/>
                                        </Form.Item>
                                        <Form.Item
                                            label="互动点赞"
                                            name="likeStatus"
                                            rules={[{required: true, message: '请选择是否开启互动点赞!'}]}
                                        >
                                            <Select options={[{label: "未开启", value: 0}, {label: "已开启", value: 1}]}
                                                    placeholder="请选择是否开启互动点赞" allowClear={true}/>
                                        </Form.Item>
                                        <Form.Item
                                            label="评论审核"
                                            name="commentStatus"
                                            rules={[{required: true, message: '请选择是否开启评论审核!'}]}
                                        >
                                            <Select options={[{label: "未开启", value: 0}, {label: "已开启", value: 1}]}
                                                    placeholder="请选择是否开启评论审核" allowClear={true}/>
                                        </Form.Item>

                                        <Form.Item
                                            label="观看奖励"
                                            name="giftStatus"
                                            rules={[{required: true, message: '请选择是否开启观看奖励!'}]}
                                            initialValue={1}
                                        >
                                            <Select
                                                options={[{label: "未配置", value: 0}, {label: "积分红包", value: 1}]}
                                                placeholder="请选择是否开启观看奖励" allowClear={true}
                                                onChange={(value) => setGiftType(value as number)}/>
                                        </Form.Item>

                                        {/* 积分红包规则列表 - 动态增减表单项 */}
                                        {giftType === 1 && (
                                            <div style={{marginTop: '20px'}}>
                                                {giftRule.map((rule, index) => (
                                                    <div key={rule.id || index} style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '4px',
                                                        marginBottom: '12px',
                                                        marginLeft: '100px',
                                                        whiteSpace: 'nowrap',
                                                        height: '32px'
                                                    }}>
                                                        <span style={{
                                                            fontSize: '14px',
                                                            color: '#666',
                                                            flexShrink: 0,
                                                            lineHeight: '32px'
                                                        }}>直播开始第</span>
                                                        <Form.Item name={['giftRule', index, 'upCount']}
                                                                   key={`${rule.id || index}-up`}
                                                                   initialValue={rule.upCount}
                                                                   style={{marginBottom: 0}}>
                                                            <Input style={{
                                                                width: '50px',
                                                                textAlign: 'center',
                                                                height: '28px'
                                                            }}/>
                                                        </Form.Item>
                                                        <span style={{
                                                            fontSize: '14px',
                                                            color: '#666',
                                                            flexShrink: 0,
                                                            lineHeight: '32px'
                                                        }}>分钟至</span>
                                                        <Form.Item name={['giftRule', index, 'downCount']}
                                                                   key={`${rule.id || index}-down`}
                                                                   initialValue={rule.downCount}
                                                                   style={{marginBottom: 0}}>
                                                            <Input style={{
                                                                width: '50px',
                                                                textAlign: 'center',
                                                                height: '28px'
                                                            }}/>
                                                        </Form.Item>
                                                        <span style={{
                                                            fontSize: '14px',
                                                            color: '#666',
                                                            flexShrink: 0,
                                                            lineHeight: '32px'
                                                        }}>分钟</span>

                                                        {/* 规则描述信息 */}
                                                        {rule.marketingRuleId && (
                                                            <span style={{
                                                                fontSize: '14px',
                                                                color: '#666',
                                                                flexShrink: 0,
                                                                lineHeight: '32px',
                                                                marginLeft: '8px'
                                                            }}>
                                                        ，累计观看{rule.waitTime || 0}分钟获得{rule.giftNum || 0}积分，共{rule.giftCount || 0}份，预算{rule.giftTotal || 0}积分
                                                    </span>
                                                        )}

                                                        <Button type="link"
                                                                onClick={() => openRuleModal(index)}>更换规则</Button>
                                                        <Button type="link" icon={<PlusOutlined/>} onClick={() => {
                                                            setGiftRules([...giftRule, {
                                                                id: Date.now(),
                                                                upCount: 0,
                                                                downCount: 0,
                                                                marketingRuleId: null,
                                                            }]);
                                                        }}/>
                                                        {giftRule.length > 1 && (
                                                            <Button type="link" danger icon={<MinusOutlined/>}
                                                                    onClick={() => {
                                                                        setGiftRules(giftRule.filter((_, i) => i !== index));
                                                                    }}/>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </Form>

                                    <div style={{
                                        position: 'fixed',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        backgroundColor: '#fff',
                                        padding: '8px 24px',
                                        boxShadow: '0 -2px 10px rgba(0,0,0,0.1)',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        gap: '12px',
                                        zIndex: 1000
                                    }}>
                                        <Button type="primary" onClick={form1.submit}>保存</Button>
                                    </div>
                                </>
                            )}

                            {/* 评论审核Tab内容 */}
                            {detailActiveTab === 'comments' && (
                                <div>
                                    <Card
                                        title="评论审核列表"
                                        bordered={false}
                                    >
                                        <Table

                                            dataSource={commentList}
                                            pagination={{
                                                total: commentPagination.total,
                                                pageSize: commentPagination.pageSize,
                                                current: commentPagination.pageNo,
                                                showSizeChanger: true,
                                                pageSizeOptions: ['10', '20', '50', '100'],
                                                showTotal: (total: number) => `共 ${total} 条`,
                                                onChange: async (page: number, pageSize: number) => {
                                                    await getCommentList({
                                                        body: {
                                                            roomId: currentRoomId,
                                                            pageNo: page,
                                                            pageSize: pageSize
                                                        },
                                                        onSuccess: (res: any) => {
                                                            setCommentList(res?.data?.list || []);
                                                            setCommentPagination({
                                                                pageNo: res?.data?.pageNum || 1,
                                                                pageSize: res?.data?.pageSize || 10,
                                                                total: res?.data?.total || 0
                                                            });
                                                        },
                                                        onFail: (err: any) => {
                                                            message?.error(err.msg)
                                                        },
                                                    });
                                                },
                                            }}
                                            rowKey="commentId"
                                            size="small"
                                            columns={[
                                                {
                                                    title: '用户ID',
                                                    dataIndex: 'inviteCode',
                                                },
                                                {
                                                    title: '手机号码',
                                                    dataIndex: 'phone',
                                                },
                                                {
                                                    title: '用户昵称',
                                                    dataIndex: 'nickName',
                                                },
                                                {
                                                    title: 'IP地址',
                                                    dataIndex: 'ipCode',
                                                },
                                                {
                                                    title: 'IP归属地区',
                                                    dataIndex: 'ipAddress',
                                                },
                                                {
                                                    title: '评论内容',
                                                    dataIndex: 'content',
                                                    render: (text: any) => {
                                                        return <TooltipIfOverflow text={text} width={300}/>
                                                    }
                                                },
                                                {
                                                    title: '评论时间',
                                                    dataIndex: 'commentTime',
                                                },
                                                {
                                                    title: '审核结果',
                                                    dataIndex: 'status',
                                                    render: (status: number, record: any) => {
                                                        return (
                                                            <Switch
                                                                checked={status === 1}
                                                                checkedChildren="通过"
                                                                unCheckedChildren="拒绝"
                                                                onChange={async (checked: any) => {
                                                                    await auditComment({
                                                                        body: {
                                                                            msgId: record.msgId,
                                                                            commentId: record.commentId,
                                                                            roomId: currentRoomId,
                                                                            allow: checked
                                                                        },
                                                                        onSuccess: async (res: any) => {
                                                                            message?.success(res?.msg);
                                                                            // 刷新评论列表
                                                                            await getCommentList({
                                                                                body: {
                                                                                    roomId: currentRoomId,
                                                                                    pageNo: commentPagination.pageNo,
                                                                                    pageSize: commentPagination.pageSize
                                                                                },
                                                                                onSuccess: (listRes: any) => {
                                                                                    setCommentList(listRes?.data?.list || []);
                                                                                    setCommentPagination({
                                                                                        pageNo: listRes?.data?.pageNum || 1,
                                                                                        pageSize: listRes?.data?.pageSize || 10,
                                                                                        total: listRes?.data?.total || 0
                                                                                    });
                                                                                },
                                                                            });
                                                                        },
                                                                        onFail: (err: any) => {
                                                                            message?.error(err.msg)
                                                                        },
                                                                    });
                                                                }}
                                                            />
                                                        );
                                                    },
                                                },
                                            ]}
                                        />
                                    </Card>
                                </div>
                            )}

                            {/* 观看奖励Tab内容 */}
                            {detailActiveTab === 'goods' && (
                                <div>
                                    <Card
                                        title="观看奖励列表"
                                        bordered={false}
                                    >
                                        {/* 搜索区域 */}
                                        <div style={{display:"flex",flexDirection:"row",justifyContent:"space-between"}}>
                                        <div style={{display: 'flex', gap: '12px', marginBottom: '16px'}}>
                                            <Input
                                                placeholder="请输入用户ID"
                                                value={rewardSearch.inviteCode}
                                                onChange={(e) => setRewardSearch({...rewardSearch, inviteCode: e.target.value})}
                                                style={{width: '200px'}}
                                            />
                                            <Input
                                                placeholder="请输入手机号码"
                                                value={rewardSearch.phone}
                                                onChange={(e) => setRewardSearch({...rewardSearch, phone: e.target.value})}
                                                style={{width: '200px'}}
                                            />
                                            <Button type="primary" onClick={() => {
                                                // 搜索
                                                getRewardList({
                                                    body: {
                                                        roomId: currentRoomId,
                                                        pageNo: 1,
                                                        pageSize: rewardPagination.pageSize,
                                                        inviteCode: rewardSearch.inviteCode,
                                                        phone: rewardSearch.phone
                                                    },
                                                    onSuccess: (res: any) => {
                                                        setRewardList(res?.data?.list || []);
                                                        setRewardPagination({
                                                            pageNo: res?.data?.pageNum || 1,
                                                            pageSize: res?.data?.pageSize || 10,
                                                            total: res?.data?.total || 0
                                                        });
                                                    },
                                                    onFail: (err: any) => {
                                                        message?.error(err.msg)
                                                    },
                                                });
                                            }}>搜索</Button>
                                            <Button onClick={() => {
                                                setRewardSearch({inviteCode: '', phone: ''});
                                                getRewardList({
                                                    body: {
                                                        roomId: currentRoomId,
                                                        pageNo: 1,
                                                        pageSize: rewardPagination.pageSize
                                                    },
                                                    onSuccess: (res: any) => {
                                                        setRewardList(res?.data?.list || []);
                                                        setRewardPagination({
                                                            pageNo: res?.data?.pageNum || 1,
                                                            pageSize: res?.data?.pageSize || 10,
                                                            total: res?.data?.total || 0
                                                        });
                                                    },
                                                });
                                            }}>重置</Button>
                                        </div>

                                        {/* 统计信息 */}
                                        <div style={{display: 'flex', gap: '24px', marginBottom: '16px', fontSize: '14px'}}>
                                            <span >奖励类型：<span style={{color:"red"}}>积分</span></span>
                                            <span>预算总量：<span style={{color:"red"}}>{rewardProgress?.total || 0}</span></span>
                                            <span>发放进度：<span style={{color:"red"}}>{rewardProgress?.rewardCount || 0}/{rewardProgress?.total || 0}</span></span>
                                        </div>
                                        </div>
                                        {/* 表格 */}
                                        <Table
                                            dataSource={rewardList}
                                            pagination={{
                                                total: rewardPagination.total,
                                                pageSize: rewardPagination.pageSize,
                                                current: rewardPagination.pageNo,
                                                showSizeChanger: true,
                                                pageSizeOptions: ['10', '20', '50', '100'],
                                                showTotal: (total: number) => `共 ${total} 条`,
                                                onChange: async (page: number, pageSize: number) => {
                                                    await getRewardList({
                                                        body: {
                                                            roomId: currentRoomId,
                                                            pageNo: page,
                                                            pageSize: pageSize,
                                                            inviteCode: rewardSearch.inviteCode,
                                                            phone: rewardSearch.phone
                                                        },
                                                        onSuccess: (res: any) => {
                                                            setRewardList(res?.data?.list || []);
                                                            setRewardPagination({
                                                                pageNo: res?.data?.pageNum || 1,
                                                                pageSize: res?.data?.pageSize || 10,
                                                                total: res?.data?.total || 0
                                                            });
                                                        },
                                                        onFail: (err: any) => {
                                                            message?.error(err.msg)
                                                        },
                                                    });
                                                },
                                            }}
                                            rowKey="userId"
                                            size="small"
                                            columns={[
                                                {
                                                    title: '用户ID',
                                                    dataIndex: 'inviteCode',
                                                },
                                                {
                                                    title: '手机号码',
                                                    dataIndex: 'phone',
                                                },
                                                {
                                                    title: '用户昵称',
                                                    dataIndex: 'nickName',
                                                },
                                                {
                                                    title: '奖励内容',
                                                    dataIndex: 'integral',
                                                    render: (integral: number) => `${integral}积分`,
                                                },
                                                {
                                                    title: '领取时间',
                                                    dataIndex: 'createTime',
                                                },
                                            ]}
                                        />
                                    </Card>
                                </div>
                            )}
                        </div>
                    </div>
                )
                }
            </Drawer>

            {/* 素材库选择弹窗 */}
            <Modal
                title="素材库选择"
                open={materialModalVisible}
                onCancel={() => setMaterialModalVisible(false)}
                footer={null}
                width={900}
            >
                <div style={{marginBottom: 16, display: 'flex', gap: 16, alignItems: 'center'}}>
                    <Select
                        value={materialSource}
                        onChange={setMaterialSource}
                        style={{width: 120}}
                        options={[
                            {label: '全部来源', value: 0},
                            {label: '直播录制', value: 1},
                            {label: '本地上传', value: 2},
                        ]}
                    />
                    <Input
                        placeholder="请输入素材名称"
                        value={materialSearchText}
                        onChange={(e) => setMaterialSearchText(e.target.value)}
                        style={{width: 200}}
                    />
                    <Button type="primary" onClick={() => {
                            setMaterialPagination({pageNo: 1, pageSize: materialPagination.pageSize});
                            materialTableRef.current?.reload();
                        }}>搜索</Button>
                    <Button onClick={() => {
                        setMaterialSearchText('');
                        setMaterialSource(0);
                        setMaterialPagination({pageNo: 1, pageSize: materialPagination.pageSize});
                        materialTableRef.current?.reload();
                    }}>重置</Button>
                </div>
                <ProTable
                    actionRef={materialTableRef}
                    rowKey={'id'}
                    size="small"
                    toolBarRender={false}
                    columns={[
                        {
                            title: '选择',
                            dataIndex: 'selected',
                            width: 60,
                            render: (_: any, record: any) => (
                                <input
                                    type="radio"
                                    checked={selectedMaterial?.id === record?.id}
                                    onChange={() => setSelectedMaterial(record)}
                                />
                            ),
                        },
                        {
                            title: '素材ID',
                            dataIndex: 'id',
                        },
                        {
                            title: '素材名称',
                            dataIndex: 'materialName',
                            render: (text: any, record: any) => (
                                <span>
                                    {text}
                                    {record?.materialImage && (
                                        <img
                                            src={record?.materialImage}
                                            style={{width: 60, height: 40, objectFit: 'cover', marginLeft: 8, cursor: 'pointer', verticalAlign: 'middle'}}
                                            onClick={() => {
                                                setPreviewImage(record?.materialImage);
                                                setPreviewOpen(true);
                                            }}
                                            alt=""/>
                                    )}
                                </span>
                            ),
                        },
                        {
                            title: '素材来源',
                            dataIndex: 'materialSource',
                            render: (val: number) => (
                                 val === 1 ? '直播录制' : '本地上传'
                            ),
                        },
                        {
                            title: '素材大小(MB)',
                            dataIndex: 'materialSize',
                        },
                        {
                            title: '视频时长',
                            dataIndex: 'materialTime',
                            render: (val: number) => {
                                if (!val) return '-';
                                const hours = Math.floor(val / 3600);
                                const minutes = Math.floor((val % 3600) / 60);
                                const seconds = val % 60;
                                return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                            },
                        },
                        {
                            title: '引用次数',
                            dataIndex: 'materialUse',
                        },
                    ]}
                    request={async (params: any) => {
                        return await getData({
                            ...params,
                            materialName: materialSearchText,
                            materialSource: materialSource === 0 ? undefined : materialSource,
                        }, {}, getMaterialList);
                    }}
                    search={false}
                    pagination={{
                        current: materialPagination.pageNo,
                        pageSize: materialPagination.pageSize,
                        pageSizeOptions: ['10', '20', '50', '100'],
                        showSizeChanger: true,
                        onChange: (page, pageSize) => {
                            setMaterialPagination({pageNo: page, pageSize});
                        },
                    }}
                />
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16}}>
                    <a href="/materialManager" style={{color: '#1890FF', fontSize: 12}}>前往素材管理</a>
                    <div style={{display: 'flex', gap: 12}}>
                        <Button onClick={() => setMaterialModalVisible(false)}>取消</Button>
                        <Button type="primary" onClick={async() => {
                            if (!selectedMaterial) {
                                message?.warning('请选择一个素材');
                                return;
                            }
                             await validateMaterial({
                                 body:{
                                     materialUrl: selectedMaterial?.materialUrl,
                                 },
                                 onSuccess: (res: any) => {
                                     if (res?.code === 200) {
                                         form1.setFieldValue('materialId', selectedMaterial.id);
                                         form1.setFieldValue('materialName', selectedMaterial.materialName);
                                         setMaterialModalVisible(false);
                                         setMaterialConfigured(true);
                                     }
                                 },
                                 onFail: (res: any) => {
                                     message?.error(res?.msg || '素材验证失败');
                                 }
                            });

                        }}>确定</Button>
                    </div>
                </div>
            </Modal>
            <Modal
                open={previewOpen}
                onCancel={() => setPreviewOpen(false)}
                footer={null}
                width={800}
            >
                <img src={previewImage} style={{width: '100%', display: 'block'}}/>
            </Modal>

            {/* 分享弹窗 */}
            <Modal
                title="直播间分享"
                open={shareModalVisible}
                onCancel={() => { setShareModalVisible(false); }}
                footer={null}
                width={450}
                destroyOnHidden={true}
            >
                <div style={{padding: '20px'}}>
                    {/* 直播码 */}
                    <div style={{marginBottom: '16px'}}>
                        <div style={{fontSize: '14px', color: '#666', marginBottom: '8px'}}>直播码</div>
                        <div style={{fontSize: '16px', fontWeight: 'bold', color: '#333'}}>{currentLiveData?.roomCode || '-'}</div>
                    </div>

                    {/* 直播口令 */}
                    <div style={{marginBottom: '16px'}}>
                        <div style={{fontSize: '14px', color: '#666', marginBottom: '8px'}}>直播口令</div>
                        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                            <Input
                                style={{flex: 1}}
                                value={currentLiveData?.roomCode + ' ' + (shareToken || '生成中...')}
                                readOnly
                            />
                            <Button
                                onClick={() => {
                                    const text = currentLiveData?.roomCode + ' ' + shareToken;
                                    navigator.clipboard.writeText(text);
                                    message?.success('复制成功');
                                }}
                                disabled={!shareToken}
                            >
                                复制
                            </Button>
                        </div>
                    </div>

                    {/* 直播间二维码 */}
                    <div>
                        <div style={{fontSize: '14px', color: '#666', marginBottom: '8px'}}>直播间二维码</div>
                        <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                            <QRCode value={currentLiveData?.roomCode || ''} size={128}/>
                            <div style={{fontSize: '12px', color: '#999'}}>APP内扫码进入直播间</div>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* 播放器弹窗 */}
            <Modal
                open={playerModalVisible}
                onCancel={() => { setPlayerModalVisible(false); }}
                footer={null}
                width={800}
                destroyOnHidden={true}
                title="直播间播放"
            >
                <div style={{padding: '16px', textAlign: 'center'}}>
                    {playerUrl ? (
                        <video
                            src={playerUrl}
                            controls
                            autoPlay
                            style={{width: '100%', maxHeight: '450px', backgroundColor: '#000'}}
                        />
                    ) : (
                        <div style={{padding: '40px', color: '#999'}}>暂无拉流地址</div>
                    )}
                </div>
            </Modal>

        </Body>
    );
};