const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('content.js','utf8');
const context=vm.createContext({document:{querySelector:()=>null,body:{dataset:{page:'home'}}},window:{location:{pathname:'/'}}});
vm.runInContext(source+'\n'+fs.readFileSync('script.js','utf8').split('const setHeaderState')[0],context);
for(const lang of ['vi','en']){
 const groups=vm.runInContext(`siteContent.${lang}.peopleList`,context),people=groups.flatMap(g=>g.members);
 assert.equal(people.length,22);assert.equal(new Set(people.map(p=>p.name)).size,22);
 const students=groups.find(g=>g.section===(lang==='vi'?'Học viên và sinh viên':'Students'));
 const studentCards=lang==='vi'
   ? [['Lê Minh Anh','Học viên thạc sĩ','le-minh-anh'],['Nguyễn Trần Dinh','Nghiên cứu sinh','nguyen-tran-dinh'],['Đinh Thị Thu Hoài','Học viên thạc sĩ','dinh-thi-thu-hoai']]
   : [['Le Minh Anh','Master’s student','le-minh-anh'],['Nguyen Tran Dinh','PhD Candidate','nguyen-tran-dinh'],['Dinh Thi Thu Hoai','Master’s student','dinh-thi-thu-hoai']];
 const graduate=groups.find(g=>g.id==='alumni');assert.ok(graduate);assert.equal(graduate.members.length,1);
 const duc=graduate.members[0];assert.equal(duc.name,lang==='vi'?'TS. Đào Hồng Đức':'Dr. Dao Hong Duc');assert.equal(duc.defense.date,'2020-05-28');assert.equal(duc.defense.code,'9 52 03 20');
 assert.ok(duc.defense.supervisors.includes(lang==='vi'?'Đỗ Quang Trung':'Do Quang Trung') && duc.defense.supervisors.includes(lang==='vi'?'Đào Ngọc Nhiệm':'Dao Ngoc Nhiem'));
 const names=lang==='vi'?['NCS. Nguyễn Trần Dũng','ThS. Đỗ Nguyễn Huy Tuấn','ThS. Hà Thị Hằng Thục']:['PhD Candidate Nguyen Tran Dung','MSc. Do Nguyen Huy Tuan','MSc. Ha Thi Hang Thuc'];
 const dung=groups[1].members.find(p=>p.name===names[0]);assert.equal(dung?.photo,'../assets/nguyen-tran-dung.jpg');assert.equal(dung.role,lang==='vi'?'Nghiên cứu viên':'Researcher');
 const head=vm.runInContext(`siteContent.${lang}.contact.head`,context),rank=lang==='vi'?'Trưởng phòng · Nghiên cứu viên cao cấp':'Head of Laboratory · Senior Researcher (Grade I)';
 assert.equal(groups[0].members.find(p=>p.name===head.name)?.role,rank);assert.equal(head.title,rank);
 names.forEach((n,i)=>{const p=people.find(p=>p.name===n);assert.ok(p);assert.equal(p.employment,lang==='vi'?(i===2?'Hợp đồng':'Biên chế'):(i===2?'Contract staff':'Permanent staff'));});
 const giang=people.find(p=>p.name===(lang==='vi'?'NCS. Lê Hà Giang':'PhD Candidate Le Ha Giang'));
 assert.ok(giang);assert.equal(giang.affiliation,lang==='vi'?'Viện Hóa học':'Institute of Chemistry');assert.equal(giang.photo,'../assets/le-ha-giang.jpg');assert.ok(giang.focus.includes('Ag3VO4')&&giang.focus.includes('Ce-UiO-66')&&giang.focus.includes('RR195'));
 const vinh=people.find(p=>p.name===(lang==='vi'?'NCS. Nguyễn Văn Vinh':'PhD Candidate Nguyen Van Vinh'));
 assert.ok(vinh);assert.equal(vinh.photo,'../assets/nguyen-van-vinh.jpg');assert.ok(vinh.focus.includes('ZnO/Fe2O3')&&vinh.focus.includes('ZnO/g-C3N4'));
 const container={};context.container=container;vm.runInContext(`renderList(container,'peopleList','${lang}')`,context);
 assert.ok(container.innerHTML.includes('Ag<sub>3</sub>VO<sub>4</sub>')&&container.innerHTML.includes('Ce-UiO-66')&&container.innerHTML.includes('RR195'));
 assert.ok(container.innerHTML.includes('ZnO/Fe<sub>2</sub>O<sub>3</sub>')&&container.innerHTML.includes('ZnO/g-C<sub>3</sub>N<sub>4</sub>'));
 assert.ok(container.innerHTML.includes(`<img class="avatar-photo" src="../assets/do-nguyen-huy-tuan.jpg" alt="${names[1]}" />`),'Missing portrait for '+names[1]);
 for(const [name,role,slug] of studentCards){
   const person=students.members.find(p=>p.name===name);assert.equal(person?.role,role);assert.equal(person.photo,`../assets/${slug}.jpg`);
   assert.ok(container.innerHTML.includes(`<img class="avatar-photo" src="${person.photo}" alt="${name}" /><h3>${name}</h3><p class="person-role">${role}</p>`));
 }
 assert.equal((container.innerHTML.match(/<article /g)||[]).length,22);
 assert.ok(container.innerHTML.includes('id="alumni"') && container.innerHTML.includes('datetime="2020-05-28"'));
 assert.ok(container.innerHTML.includes(`href="${duc.photo}"`) && container.innerHTML.includes(`src="${duc.photo}"`) && container.innerHTML.includes(duc.defense.alt));
 assert.ok(container.innerHTML.includes('La<sub>2</sub>O<sub>3</sub>') && container.innerHTML.includes('CeO<sub>2</sub>'));
 assert.equal((container.innerHTML.match(/employment-badge/g)||[]).length,3);
 assert.ok(!container.innerHTML.includes('undefined'));assert.ok(!container.innerHTML.includes('<p></p>'));
 assert.ok(!container.innerHTML.includes('will be updated'));
 for(const p of people){if(p.photo)assert.ok(fs.existsSync('pages/'+p.photo),p.photo);}
}
for(const name of ['research-fields','research-fields-en','research-fields-mobile','research-fields-en-mobile']){
 const svg=fs.readFileSync(`assets/${name}.svg`,'utf8');assert.equal((svg.match(/stroke-opacity=".26"/g)||[]).length,5);assert.ok(svg.includes('<title id="title">'));
}
assert.ok(fs.readFileSync('index.html','utf8').includes('data-hero-mobile'));
console.log('PASS: bilingual rendering, 22 cards/language, names, employment, local photos, four five-direction SVGs.');
