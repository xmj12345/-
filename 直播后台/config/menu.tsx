import {Icon} from '@/components';
import {
    CaiDan,
    Juese, Baobiao, ZhiBao, Material, Marketing, Point
} from "@/components/icon";


export default [
    {
        key: "/userList",
        icon: <Icon type={Juese}/>,
        label: '用户管理',
        accessible: "sys:userList",
    },
    {
        key: "/liveManager",
        icon: <Icon type={ZhiBao}/>,
        label: '直播管理',
        accessible: "sys:liveManager",
        children: [
            {
                key: "/liveManager/createLive",
                label: "直播间列表",
                accessible: "sys:createLive",
            },
            {
                key: "/liveManager/liveAccount",
                label: "开播账号管理",
                accessible: "sys:liveAccount",
            },
        ]
    },
    // {
    //     key: "/analytics",
    //     icon: <Icon type={Baobiao}/>,
    //     label: '直播统计',
    //     accessible: "sys:analytics",
    // },
    {
        key: "/materialManager",
        icon: <Icon type={Material}/>,
        label: '素材管理',
        accessible: "sys:materialManager",
    },
    {
        key: "/marketingManager",
        icon: <Icon type={Marketing}/>,
        label: '营销管理',
        accessible: "sys:marketingManager",
        children: [
            {
                key: "/marketingManager/marketing",
                label: "观看奖励",
                accessible: "sys:marketing",
            },
            {
                key: "/marketingManager/point",
                label: "积分管理",
                accessible: "sys:point",
            },
        ]
    },
    {
        key: '/otherSetting',
        icon: <Icon type={CaiDan}/>,
        label: '其他配置',
        accessible: "sys:otherSetting",
        children: [

            {
                key: "/otherSetting/channel",
                label: "频道管理",
                accessible: "sys:channel",
            },
            {
                key: "/otherSetting/liveSetting",
                label: "直播间配置",
                accessible: "sys:liveSetting",
            },
            // {
            //     key: "/otherSetting/pointSetting",
            //     label: "积分规则配置",
            //     accessible: "sys:pointSetting",
            // },
            // {
            //     key: "/otherSetting/antiIdle",
            //     label: "防挂机规则配置",
            //     accessible: "sys:antiIdle",
            // },
            {
                key: "/otherSetting/systemSetting",
                label: "系统图片配置",
                accessible: "sys:systemSetting",
            },
            {
                key: "/otherSetting/appDownLoad",
                label: "app上传",
                accessible: "sys:appDownLoad",
            },
            // {
            //     key: "/otherSetting/codeList",
            //     label: "验证码管理",
            //     accessible: "sys:codeList",
            // },
        ]
    },
    // {
    //     key: '/menuAuth',
    //     icon: <Icon type={CaiDan}/>,
    //     label: '权限管理',
    //     accessible: "sys:manage",
    //     children: [
    //         {
    //             key: "/menuAuth/menu",
    //             label: "菜单管理",
    //             accessible: "sys:menu:list",
    //         },
    //         {
    //             key: "/menuAuth/role",
    //             label: "角色管理",
    //             accessible: "sys:role:list",
    //         },
    //         {
    //             key: "/menuAuth/user",
    //             label: "用户管理",
    //             accessible: "sys:user:list",
    //         },
    //     ]
    // },

]