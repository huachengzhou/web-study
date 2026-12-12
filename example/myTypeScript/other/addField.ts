// 增加字段


type ProjectInfo = {
    name: string;
    description: string;
    id: string | number
}

type ProjectBasisInfo = ProjectInfo & {
    createDate: Date,
    createTime: Date,
    createUser: string,
    createUserName: string
}

let projectInfo: ProjectInfo = {
    description: '国家体育场',
    name: '地基第三期',
    id: 3
}

console.log(projectInfo);

let projectInfoDetail: ProjectBasisInfo = {
    name: '地基第三期',
    description: '国家体育场（National Stadium），又名“鸟巢”（Bird\'s Nest），位于北京奥林匹克公园中心区南部，为2008年北京奥运会的主体育场，举行了2008年夏季奥运会、残奥会开闭幕式、田径比赛及足球比赛决赛，以及2022年冬季奥运会、冬残奥会开闭幕式。',
    id: 2,
    createDate: new Date(),
    createTime: new Date(),
    createUser: "g233",
    createUserName: "北京体育馆",
};

console.log(projectInfoDetail);