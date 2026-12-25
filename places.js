// x/y are points on the 1536 × 1024 illustration. A missing point means the scene is off the town map.
// An event may cut between two places. Optional text and cast overrides describe the local part only.
window.HAWKINS_PLACES = [
  {id:'byers',name:'拜尔斯家',en:'Byers House',alias:'威尔家 乔伊斯家 棚屋',point:[186,916],major:true,stories:[
    {key:'S01E01',chapter:'背后的灯泡',title:'后院的棚屋',text:'威尔慌忙冲回家，门链却像是自己滑开了。他穿过后门，躲进院子里的棚屋。',cast:[1],more:[28]},
    {key:'S01E03'},{key:'S02E04'},{key:'S02E05'},{key:'S02E08'}
  ]},
  {id:'wheeler',name:'惠勒家',en:'Wheeler House',alias:'迈克家 霍莉家 地下室',point:[643,658],major:true,stories:[
    {key:'S01E02'},{key:'S02E02'},{key:'S05E02'}
  ]},
  {id:'lab',name:'霍金斯实验室',en:'Hawkins National Laboratory',alias:'彩虹房 国家实验室',point:[1250,837],major:true,stories:[
    {key:'S02E09'},
    {key:'S04E05',context:'实验室的记忆',text:'在内华达的水槽中，小十一重回霍金斯实验室的彩虹房。无论她走出哪扇门，都会回到原地。'},
    {key:'S04E07',context:'实验室的记忆',text:'小十一在妮娜计划里重历往事。回忆中的这座实验室，藏着那天发生的一切。'}
  ]},
  {id:'school',name:'霍金斯校园',en:'Hawkins Schools',alias:'中学 初中 高中 体育馆 地狱火俱乐部 操场',point:[388,410],major:true,stories:[
    {key:'S01E07',context:'初中体育馆'},
    {key:'S01E08',context:'初中教室',cast:[3,2,4,5],more:[28]},
    {key:'S02E01',context:'初中教室'},{key:'S02E03',context:'初中操场'},
    {key:'S04E01',context:'高中体育馆与社团教室'}
  ]},
  {id:'starcourt',name:'星庭商场',en:'Starcourt Mall',alias:'购物中心 冰淇淋店 冰激凌店',point:[1299,395],major:true,stories:[
    {key:'S03E02',context:'冰淇淋店'},{key:'S03E05',context:'商场地下'},{key:'S03E08',context:'商场地下'}
  ]},
  {id:'lake',name:'情人湖',en:'Lovers’ Lake',alias:'湖底 船屋',point:[255,159],major:true,stories:[{key:'S04E06'}]},
  {id:'creel',name:'克里尔老宅',en:'Creel House',alias:'老宅 旧宅 鬼屋',point:[800,135],major:true,stories:[
    {key:'S04E09',chapter:'两张纸上的约会',title:'阁楼里的两张纸条',text:'麦克斯在老宅里等维克那出现。耳机里还放着歌，卢卡斯没法和她说话，只好在纸上写下周五的电影邀约。',cast:[6,5,12,26],more:[]}
  ]},
  {id:'radio',name:'WSQK 电台',en:'The Squawk',alias:'广播站 铁塔',point:[1363,145],major:true,stories:[
    {key:'S05E01'},{key:'S05E07',context:'电台里的作战计划'}
  ]},
  {id:'trailer',name:'拖车营地',en:'Forest Hills Trailer Park',alias:'埃迪家 房车营地',point:[175,325],major:true,stories:[
    {key:'S04E02'},
    {key:'S04E07',chapter:'悬在半空的床单',title:'扔向天花板的绳索',text:'达斯汀把床单系在一起，使劲抛向天花板上的裂口。另一边的朋友需要抓住绳索才能回家。',cast:[4,5,6,12],more:[11,10,8,7]}
  ]},
  {id:'quarry',name:'采石场',en:'Sattler Quarry',alias:'采石场 悬崖',point:[1350,581],major:true,stories:[{key:'S01E06'}]},
  {id:'cemetery',name:'霍金斯墓园',en:'Hawkins Cemetery',alias:'公墓 墓地 比利墓地',point:[1038,270],stories:[{key:'S04E04'}]},
  {id:'cabin',name:'霍珀的木屋',en:'Hopper’s Cabin',alias:'林中木屋 小十一家',point:[573,567],stories:[
    {key:'S03E03',text:'麦克斯来霍珀的木屋过夜。两个女孩玩起隔空偷看的游戏，轮到比利时，小十一听见一个女孩在呼救。'},
    {key:'S03E06',chapter:'木屋里的争论',title:'谁来决定何时停下',text:'小十一试图从比利的记忆里找出怪物的藏身处。迈克看着她流鼻血，和麦克斯争执起来。',cast:[3,2,6],more:[20]}
  ]},
  {id:'steel',name:'废钢厂',en:'Brimborn Steel Works',alias:'废弃钢厂 工厂',point:[711,900],major:true,stories:[
    {key:'S03E01',title:'赴约路上的碎玻璃',text:'比利正开车去赴约，车窗突然碎裂。路边那座废弃的钢厂里，传来了奇怪的声音。',cast:[20],more:[27]},
    {key:'S03E06',context:'比利的记忆',title:'海滩之后的建筑',text:'小十一坐在木屋里，在比利的记忆中穿过童年的海滩。一座熟悉的工厂出现在前方。'}
  ]},
  {id:'mirkwood',name:'幽暗密林',en:'Mirkwood',alias:'林间小路 回家的路 黑森林',point:[1161,937],stories:[{key:'S01E01'}]},
  {id:'woods',name:'林中树洞',en:'Hawkins Woods',alias:'森林 树林 猎鹿',point:[453,201],stories:[{key:'S01E05'}]},
  {id:'morgue',name:'停尸房',en:'Town Morgue',alias:'验尸房',point:[525,320],stories:[{key:'S01E04'}]},
  {id:'library',name:'公共图书馆',en:'Public Library',alias:'报纸 档案馆',point:[870,389],stories:[{key:'S04E03'}]},
  {id:'square',name:'市中心',en:'Town Square',alias:'军管区 MAC-Z 军事管制区',point:[784,462],stories:[{key:'S05E04',context:'镇中心军管区'}]},
  {id:'market',name:'布拉德利超市',en:'Bradley’s Big Buy',alias:'烟花 超级市场',point:[976,469],stories:[{key:'S03E07'}]},
  {id:'pool',name:'社区泳池',en:'Community Pool',alias:'游泳池 桑拿房',point:[810,679],stories:[{key:'S03E04'}]},
  {id:'turnbow',name:'特恩鲍家',en:'Turnbow House',alias:'德里克家 馅饼',point:[294,751],stories:[{key:'S05E03'}]},
  {id:'junkyard',name:'废车场',en:'Junkyard',alias:'废车厂 铁轨',point:[994,641],stories:[{key:'S02E06'}]},
  {id:'hill',name:'风云顶',en:'Weathertop',alias:'山顶天线 无线电',point:[619,105],stories:[{key:'S03E01',scene:4,title:'给苏茜的远距离呼叫',text:'达斯汀拉着伙伴们把笨重的天线搬上山顶。他想让大家听听女友苏茜的声音，等到天黑却只等来一串陌生的俄语。',cast:[4,1,5,6,2,3],more:[30]}]},
  {id:'arcade',name:'街机厅',en:'Palace Arcade',alias:'游戏厅',point:[649,456],stories:[
    {key:'S02E01',scene:2,title:'神秘的高分榜',text:'霍金斯的街机厅里，一个陌生的名字刷新了排行榜。威尔却在机器旁看见了另一个世界。',cast:[1,2,4,5],more:[6]}
  ]},
  {id:'chicago',name:'芝加哥仓库',en:'Chicago',region:'镇外',stories:[{key:'S02E07'}]},
  {id:'nina',name:'妮娜计划基地',en:'Project Nina',region:'内华达',stories:[{key:'S04E05'},{key:'S04E07'}]},
  {id:'van',name:'披萨车上的旅程',en:'On the Road',region:'前往内华达途中',stories:[{key:'S04E08'}]},
  {id:'base',name:'军方基地温室',en:'Military Base',region:'颠倒世界',stories:[{key:'S05E05'}]},
  {id:'mine',name:'记忆中的矿洞',en:'The Mine',region:'记忆空间',stories:[{key:'S05E06'}]},
  {id:'abyss',name:'深渊',en:'The Abyss',region:'异界',stories:[{key:'S05E08'}]}
];
