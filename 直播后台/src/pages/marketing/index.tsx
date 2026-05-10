import React, { useRef, useState, useEffect} from 'react';
import Body from "@/components/body";
import {ActionType, ProTable} from "@ant-design/pro-components";
import {Title} from "@/components";
import {
    App,
    Button,
    Drawer,
    Dropdown,
    Form,
    Input,
    InputNumber,
    message,
    Modal,
    ModalFuncProps,
    ModalProps,
    Select
} from "antd";
import {getData} from "@/util/page";

import {allowVideo, getUserList} from "@/service/userList";
import {DownOutlined, ExclamationCircleOutlined} from "@ant-design/icons";
import {allowRecord, exportDetailList, getDetailList, getLiveList} from "@/service/analyticsFF";
import {addOrUpdateMarket, deleteMarket, getMarketList} from "@/service/material";
import title from "@/components/title";


export default (): React.ReactNode => {
    const actionRef = useRef<ActionType>(null);

    /**
     * @param pagination 分页参数
     */
    const [pagination, setPagination] = useState({
        pageNo: 1,
        pageSize: 10,
    });






    const column: any = [
        {
            title: '奖励ID',
            dataIndex: 'id',
            hideInSearch: true,

        },
        {
            title: '参与时长(分钟)',
            dataIndex: 'waitTime',
        },
        {
            title: '单份奖励',
            dataIndex: 'giftNum',
        },
        {
            title: '奖励类型',
            dataIndex: 'giftType',
            valueEnum: {
                1: '积分',
            },
            render:(_:any,record:any)=>{
                return record?.giftType == 1 && "积分"
            },
        },
        {
            title: '发放方式',
            dataIndex: 'sendType',
            valueEnum: {
                1: '等分',
            },
            render:(_:any,record:any)=>{
                return record?.sendType == 1 && "等分"
            },
        },
        {
            title: '奖励数量',
            dataIndex: 'giftCount',
        },
        {
            title: '奖励总量',
            dataIndex: 'giftTotal',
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
                const baseItems = [
                    {
                        key: "edit",
                        label: (
                            <a style={{fontSize: "small"}} onClick={() => {
                                editMarketing(record)
                            }}>
                                修改
                            </a>
                        )
                    },
                    {
                        key: "delete",
                        label: (
                            <a style={{fontSize: "small"}} onClick={() => {
                                deleteMarketing(record?.id)
                            }}>
                                删除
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

    // 删除
    const [deleteBtn,setDeleteBtn] = useState(false)
    const deleteMarketing = async(val:any)=>{

        modal?.confirm({
            title: '确定删除吗?',
            content:'删除后将无法恢复',
            icon: <ExclamationCircleOutlined/>,
            okType: 'primary',
            loading: deleteBtn,
            onOk: async () => {
                setDeleteBtn(true)
                await deleteMarket({
                    body: {
                        id: val,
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
     * @param drawerOpen 抽屉是否打开
     */
    const [drawerOpen,setDrawerOpen] = useState(false)
    const [form] = Form.useForm()
    const [title,setTitle] = useState(undefined)
    const [giftCount, setGiftCount] = useState<string>('')
    const [giftNum, setGiftNum] = useState<string>('')


    const addMarket = async ()=>{
        setDrawerOpen(true)
    }

    const editMarketing = (val:any)=>{
        setTitle(val?.id)
        // 更新状态
        setGiftCount(String(val?.giftCount || ''))
        setGiftNum(String(val?.giftNum || ''))
        // 计算奖励总量
        const totalNum = (val?.giftCount || 0) * (val?.giftNum || 0)
        form?.setFieldsValue({
            ...val,
            totalNum
        })
        setDrawerOpen(true)
    }

    // 使用 useEffect 监听变化，自动计算奖励总量
    useEffect(() => {
        const count = parseInt(giftCount) || 0
        const num = parseInt(giftNum) || 0
        form?.setFieldsValue({
            totalNum: count * num
        })
    }, [giftCount, giftNum])

    const onFinish = async (values: any) => {
          await addOrUpdateMarket({
              body: values,
              onSuccess: (res: any) => {
                message?.success(res.msg)
                actionRef.current?.reload()
                  form?.resetFields()
                setDrawerOpen(false)
              },
              onFail: (err: any) => {
                message?.error(err.msg)
              },
          })
    }



    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>营销列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getMarketList);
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
                    <Button type="primary" onClick={addMarket}>
                        添加
                    </Button>,

                ]}
            />
            <Modal
                title={<Title>{title !== undefined ? "编辑营销" : "添加营销"}</Title>}
                open={drawerOpen}
                destroyOnHidden={true}
                forceRender={true}
                onCancel={()=>{
                    setDrawerOpen(false)
                    form?.resetFields()
                    setTitle(undefined)
                    setGiftCount('')
                    setGiftNum('')
                }}
                onOk={form?.submit}
                width={600}
            >
                <Form name="basic" form={form} style={{marginTop: 20}} labelCol={{span: 6}} wrapperCol={{span: 18}}
                      onFinish={onFinish}>
                    <Form.Item name="id" hidden>
                        <Input/>
                    </Form.Item>

                    <Form.Item label="奖励数量" name="giftCount" rules={[{required: true, message: '请输入奖励数量'}]}>
                        <Input placeholder="请输入奖励数量" allowClear={true} onChange={(e) => setGiftCount(e.target.value)}/>
                    </Form.Item>
                    <Form.Item label="单份奖励" name="giftNum" rules={[{required: true, message: '请输入单份奖励'}]}>
                        <Input placeholder="请输入单份奖励" allowClear={true} onChange={(e) => setGiftNum(e.target.value)}/>
                    </Form.Item>
                    <Form.Item label="奖励类型" name="giftType" rules={[{required: true, message: '请选择奖励类型'}]}>
                        <Select placeholder="请选择奖励类型" allowClear={true} options={[
                            {label: '积分', value: 1},
                        ]}/>
                    </Form.Item>
                    <Form.Item label="发放方式" name="sendType" rules={[{required: true, message: '请选择发放方式'}]}>
                        <Select placeholder="请选择发放方式" allowClear={true} options={[
                            {label: '等分', value: 1},
                        ]}/>
                    </Form.Item>
                    <Form.Item label="参与时长(分钟)" name="waitTime" rules={[{required: true, message: '请输入参与时长'}]}>
                        <InputNumber placeholder="请输入参与时长" style={{width: 200}}  />
                    </Form.Item>

                    <Form.Item label="奖励总量" name="totalNum" >
                        <InputNumber  style={{width: 200}} disabled />
                    </Form.Item>
                </Form>
            </Modal>
        </Body>
    );
};