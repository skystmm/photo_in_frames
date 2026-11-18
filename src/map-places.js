// Search aliases supplement the verified POI records. A match must belong to Hangzhou.
export const mapPlaces={
 meili:{query:'梅里探柿',aliases:['梅里探柿','梅里探柿景区','梅里柿子林','横一村'],district:'萧山'},
 manjue:{query:'满觉陇',aliases:['满觉陇','满觉陇村','下满觉陇','满觉陇路']},
 lake:{query:'长桥公园',aliases:['长桥公园']},xixi:{query:'西溪国家湿地公园',aliases:['西溪国家湿地公园','西溪湿地']},
 beishan:{query:'北山街',aliases:['北山街']},jiuxi:{query:'九溪烟树',aliases:['九溪烟树','九溪烟树公园']},
 meiling:{query:'梅灵南路',aliases:['梅灵南路']},taiziwan:{query:'太子湾公园',aliases:['太子湾公园']},
 longjing:{query:'龙井村',aliases:['龙井村','龙井村牌坊']},quyuan:{query:'曲院风荷',aliases:['曲院风荷']},
 guozhuang:{query:'郭庄',aliases:['郭庄','郭庄景区']},yunqi:{query:'云栖竹径',aliases:['云栖竹径','云栖竹径景区']},
 lingfeng:{query:'灵峰探梅',aliases:['灵峰探梅']},duanqiao:{query:'断桥残雪',aliases:['断桥残雪','断桥']},
 gushan:{query:'孤山公园',aliases:['孤山公园','孤山','中山公园'],district:'西湖',address:'孤山'},maojiabu:{query:'茅家埠',aliases:['茅家埠','茅家埠景区']},
 xiaohe:{query:'小河直街历史文化街区',aliases:['小河直街','小河直街历史文化街区','小河直街历史街区','小河历史文化街区']},
 city:{query:'城市阳台',aliases:['城市阳台','钱江新城城市阳台']},lingyin:{query:'飞来峰景区',aliases:['飞来峰景区','灵隐飞来峰','飞来峰','灵隐飞来峰景区']},
 zhaohui:{query:'华园弄',aliases:['华园弄','朝晖银杏林','华园弄银杏林']},hubin:{query:'湖滨步行街',aliases:['湖滨步行街','湖滨路步行街']},
 wuyun:{query:'五云山真际寺',aliases:['真际寺','真际寺遗址','五云山真际寺','真迹寺','真迹寺遗址','真际院']},
 yangjia:{query:'万市镇杨家村',aliases:['杨家村','杨家村银杏公园','杨家村银杏古树文化公园','万市杨家村古银杏文化保护主题公园'],district:'富阳'},
 qingyin:{query:'清吟街',aliases:['清吟街']},'hangzhou-tower':{query:'杭州大厦C座',aliases:['杭州大厦C座','杭州大厦购物城C座','杭州大厦购物城C座坤和店']},
 daguan:{query:'大关银杏林',aliases:['大关银杏林','上塘路银杏林','大关银杏树林','上塘银杏林']},
 jingyi:{query:'敬一书院',aliases:['敬一书院','中山公园-敬一书院']},dafo:{query:'大佛寺遗址',aliases:['大佛寺遗址','大佛寺遗迹','大佛寺石佛']},
 houshi:{query:'后市街',aliases:['后市街'],district:'上城'},
 qianwang:{query:'钱王祠',aliases:['钱王祠'],district:'上城'},
 confucius:{query:'杭州孔庙',aliases:['杭州孔庙','杭州孔庙碑林','孔庙'],district:'上城'},
 shisanjian:{query:'十三间楼 北山街',aliases:['十三间楼','十三间楼飨西湖断桥店','十三间楼·飨(西湖断桥店)','十三间楼·飨','十三间楼餐厅'],district:'西湖'},
 baita:{query:'白塔公园',aliases:['白塔公园','杭州白塔公园'],district:'上城'},
 jingshan:{query:'径山寺',aliases:['径山寺','径山万寿禅寺'],district:'余杭'}
};
const normalize=value=>String(value||'').replace(/^杭州西湖风景名胜区-/, '').replace(/杭州市|[\s·（）()\-]/g,'');
export function pickPlace(pois,profile){
 const aliases=profile.aliases.map(normalize);
 return (pois||[]).find(p=>{
  const pair=typeof p.location==='string'?p.location.split(','):null;
  const lng=Number(pair?.[0]??p.location?.lng??p.location?.getLng?.()),lat=Number(pair?.[1]??p.location?.lat??p.location?.getLat?.());
  return String(p.adcode||'').startsWith('3301')&&lng>118&&lng<121&&lat>29&&lat<31&&aliases.includes(normalize(p.name))&&(!profile.district||String(p.adname||'').includes(profile.district))&&(!profile.address||String(p.address||'').includes(profile.address));
 })||null;
}
