export default [
    {
        path: "/",
        redirect: "/userList",
    },
    {
        path: "/login",
        component: "@/pages/login",
        layout: false,
    },
    {
        path: "/userList",
        breadcrumbName: "userList",
        component:"@/pages/userList/index"
    },
    {
        path: "/liveManager",
        breadcrumbName: "liveManager",
        routes: [
            {
                path: "createLive",
                breadcrumbName: "createLive",
                component: "@/pages/liveManager/createLive",
            },
            {
                path: "liveAccount",
                breadcrumbName: "liveAccount",
                component: "@/pages/otherSetting/liveAccount",
            },
        ]
    },
    {
        path: "/materialManager",
        breadcrumbName: "materialManager",
        component:"@/pages/material/index"
    },
    {
        path: "/marketingManager",
        breadcrumbName: "marketingManager",
        routes: [
            {
                path: "marketing",
                breadcrumbName: "marketing",
                component:"@/pages/marketing/index"
            },
            {
                path: "point",
                breadcrumbName: "point",
                component:"@/pages/material/point"
            },
        ]
    },
    {
        path: "/analytics",
        breadcrumbName: "analytics",
        component:"@/pages/analyticsFF/index"
    },
    // {
    //     path: "/menuAuth",
    //     breadcrumbName: "menuAuth",
    //     routes: [
    //         {
    //             path: "menu",
    //             breadcrumbName: "menu",
    //             component: "@/pages/menuAuth/menu",
    //         },
    //         {
    //             path: "role",
    //             breadcrumbName: "role",
    //             component: "@/pages/menuAuth/role",
    //         },
    //         {
    //             path: "user",
    //             breadcrumbName: "user",
    //             component: "@/pages/menuAuth/user",
    //         },
    //     ]
    // },
    {
        path: "/otherSetting",
        breadcrumbName: "otherSetting",
        routes: [

            {
                path: "channel",
                breadcrumbName: "channel",
                component: "@/pages/channel",
            },
            {
                path: "liveSetting",
                breadcrumbName: "liveSetting",
                component: "@/pages/otherSetting/liveSetting",
            },
            {
                path: "pointSetting",
                breadcrumbName: "pointSetting",
                component: "@/pages/otherSetting/pointSetting",
            },
            {
                path: "antiIdle",
                breadcrumbName: "antiIdle",
                component: "@/pages/otherSetting/antiIdle",
            },
            {
                path: "systemSetting",
                breadcrumbName: "systemSetting",
                component: "@/pages/otherSetting/systemSetting",
            },
            {
                path: "appDownLoad",
                breadcrumbName: "appDownLoad",
                component: "@/pages/otherSetting/appDownLoad",
            },
            {
                path: "codeList",
                breadcrumbName: "codeList",
                component: "@/pages/otherSetting/codeList",
            },
        ]
    },
    {
        path: "/*",
        component: "@/pages/404.tsx",
        title: "页面不存在",
        layout: false,
    },
];