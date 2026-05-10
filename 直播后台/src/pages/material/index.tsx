import React, { useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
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
import {deleteMaterial, getMaterialList, getMaterialUse, renameMaterial} from "@/service/marketing";
import {addOrUpdateMarket} from "@/service/material";


export default (): React.ReactNode => {
    const actionRef = useRef<ActionType>(null);
    const navigate = useNavigate();

    /**
     * @param pagination 分页参数
     */
    const [pagination, setPagination] = useState({
        pageNo: 1,
        pageSize: 10,
    });
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [referenceOpen, setReferenceOpen] = useState(false);
    const [referenceId, setReferenceId] = useState<number>();
    const [referencePagination, setReferencePagination] = useState({
        pageNo: 1,
        pageSize: 10,
    });





    const column: any = [
        {
            title: '素材ID',
            dataIndex: 'id',
            hideInSearch: true,

        },
        {
            title: '素材类型',
            dataIndex: 'materialType',
            valueEnum: {
                1: '视频素材 ',
                2: '图片素材',
            },
            render:(_:any,record:any)=>{
                return record?.materialType == 1 ? "视频素材" : "图片素材"
            },
        },
        {
            title: '素材名称',
            dataIndex: 'materialName',
            render:(_:any,record:any)=>{
                return (
                    <>
                    {record?.materialName }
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
                    </>
                )
            },
        },
        {
            title: '素材来源',
            dataIndex: 'materialSource',
            valueEnum: {
                1: '直播录制 ',
                2: '本地上传',
            },
            render:(_:any,record:any)=>{
                return record?.materialSource == 1 ? "直播录制" : "本地上传"
            },
        },
        {
            title: '素材大小',
            dataIndex: 'materialSize',
            hideInSearch: true,
        },
        {
            title: '视频时长(秒)',
            dataIndex: 'materialTime',
            hideInSearch: true,
        },
        {
            title: '引用次数',
            dataIndex: 'materialUse',
            hideInSearch: true,
            render:(_:any,record:any)=>{
                return <a style={{fontSize: "small",color:"#1890FF"}} onClick={() => {
                    setReferenceId(record?.id);
                    setReferenceOpen(true);
                }}> {record?.materialUse || 0}</a>
            },
        },
        {
            title: '上传时间',
            dataIndex: 'gmtCreate',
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
                        key: "delete",
                        label: (
                            <a style={{fontSize: "small"}} aria-disabled={record?.roomCode}  onClick={() => {
                                deleteMaterials(record?.id)
                            }}>
                                删除
                            </a>
                        )
                    },
                    {
                        key: "rename",
                        label: (
                            <a style={{fontSize: "small"}} aria-disabled={record?.roomCode}  onClick={() => {
                                renameMaterials(record)
                            }}>
                                重命名
                            </a>
                        )
                    },
                    {
                        key: "downLoad",
                        label: (
                            <a style={{fontSize: "small"}} aria-disabled={record?.roomCode}  onClick={() => {
                                downloadMaterials(record)
                            }}>
                                下载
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

    // 删除素材
    const [deleteBtn,setDeleteBtn] = useState(false)
    const deleteMaterials = async(val:any)=>{

        modal?.confirm({
            title: '确定删除该素材吗?',
            content: '删除后将无法恢复',
            icon: <ExclamationCircleOutlined/>,
            okType: 'primary',
            loading: deleteBtn,
            onOk: async () => {
                setDeleteBtn(true)
                await deleteMaterial({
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
     * @param drawerOpen 弹窗是否打开
     */
    const [drawerOpen,setDrawerOpen] = useState(false)
    const [form] = Form.useForm()

    // 重命名素材
    const renameMaterials = async(val:any)=>{
        form?.setFieldsValue(val)
        setDrawerOpen(true)
    }
    const onFinish = async (values: any) => {
            await  renameMaterial({
                body:values,
                onSuccess: (res: any) => {
                    message?.success(res.msg)
                    actionRef.current?.reload()
                    setDrawerOpen(false)
                    form?.resetFields()
                },
                onFail: (err: any) => {
                    message?.error(err.msg)
                },
            })
    }

    // 下载素材
    const downloadMaterials = (val: any) => {
        const link = document.createElement('a');
        link.href = val?.materialUrl;
        link.download = val?.materialName || 'download';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }


    return (
        <Body>
            <ProTable
                form={{autoFocusFirstInput: false}}
                headerTitle={<Title>素材列表</Title>}
                actionRef={actionRef}
                rowKey={'id'}
                style={{overflowX: "auto", whiteSpace: "nowrap"}}
                scroll={{x: true}}
                columns={column}
                defaultSize={"small"}
                request={async (params: any, sort: any) => {
                    return await getData(params, sort, getMaterialList);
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
            />

            <Modal
                title={<Title>重命名素材</Title>}
                open={drawerOpen}
                destroyOnHidden={true}
                forceRender={true}
                onCancel={()=>setDrawerOpen(false)}
                onOk={form?.submit}
                width={500}
            >
                <Form name="basic" form={form} style={{marginTop: 20}} labelCol={{span: 4}} wrapperCol={{span: 20}}
                      onFinish={onFinish}>
                    <Form.Item name="id" hidden>
                        <Input/>
                    </Form.Item>
                    <Form.Item label="素材名称" name="materialName" rules={[{required: true, message: '请输入素材名称'}]}>
                        <Input placeholder="请输入素材名称" allowClear={true}/>
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                open={previewOpen}
                onCancel={() => setPreviewOpen(false)}
                footer={null}
                width={800}
            >
                <img src={previewImage} style={{width: '100%', display: 'block'}}/>
            </Modal>

            <Modal
                title={<Title>引用列表</Title>}
                open={referenceOpen}
                onCancel={() => setReferenceOpen(false)}
                footer={null}
                width={800}
            >
                <ProTable
                    rowKey={'id'}
                    size="small"
                    toolBarRender={false}
                    columns={[
                        {
                            title: '直播码',
                            dataIndex: 'liveCode',
                            hideInSearch: true,
                        },
                        {
                            title: '直播名称',
                            dataIndex: 'liveName',
                            hideInSearch: true,
                        },
                        {
                            title: '直播开始时间',
                            dataIndex: 'liveStartTime',
                            hideInSearch: true,
                        },
                        {
                            title: '允许回放',
                            dataIndex: 'recordFlag',
                            hideInSearch: true,
                            render: (val: any) => {
                                return val === 1 ? '是' : '否';
                            },
                        },
                        {
                            title: '管理',
                            hideInSearch: true,
                            render: (val: any,record:any) => {
                                return <a  style={{color: '#1890FF'}} onClick={()=>navigate(`/liveManager/createLive?id=${record?.liveId}`)}>管理</a>

                            },
                        },
                    ]}
                    request={async (params: any) => {
                        return await getData({
                            ...params,
                            id: referenceId,
                        }, {}, getMaterialUse);
                    }}
                    search={false}
                    pagination={{
                        current: referencePagination.pageNo,
                        pageSize: referencePagination.pageSize,
                        pageSizeOptions: ['10', '20', '50', '100'],
                        showSizeChanger: true,
                        onChange: (page, pageSize) => {
                            setReferencePagination({pageNo: page, pageSize});
                        },
                    }}
                />
            </Modal>

        </Body>
    );
};