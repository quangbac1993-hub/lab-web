const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('content.js','utf8');
const context=vm.createContext({document:{querySelector:()=>null,body:{dataset:{page:'home'}}},window:{location:{pathname:'/'}}});
vm.runInContext(source+'\n'+fs.readFileSync('script.js','utf8').split('const setHeaderState')[0],context);
for(const lang of ['vi','en']){
 const groups=vm.runInContext(`siteContent.${lang}.peopleList`,context),people=groups.flatMap(g=>g.members);
 assert.equal(people.length,25);assert.equal(new Set(people.map(p=>p.name)).size,25);
 const students=groups.find(g=>g.section===(lang==='vi'?'Học viên và sinh viên':'Students'));
 const studentCards=lang==='vi'
   ? [['Lê Minh Anh','Học viên thạc sĩ','le-minh-anh'],['Nguyễn Trần Dinh','Nghiên cứu sinh','nguyen-tran-dinh'],['Đinh Thị Thu Hoài','Học viên thạc sĩ','dinh-thi-thu-hoai']]
   : [['Le Minh Anh','Master’s student','le-minh-anh'],['Nguyen Tran Dinh','PhD Candidate','nguyen-tran-dinh'],['Dinh Thi Thu Hoai','Master’s student','dinh-thi-thu-hoai']];
 studentCards.push(lang==='vi' ? ['Hà Phương Long','Nghiên cứu sinh','ha-phuong-long'] : ['Ha Phuong Long','PhD Candidate','ha-phuong-long']);
 studentCards.push(lang==='vi' ? ['Lê Bảo Hưng','Nghiên cứu sinh','le-bao-hung'] : ['Le Bao Hung','PhD Candidate','le-bao-hung']);
 assert.equal(students.members.length,studentCards.length);
 const graduate=groups.find(g=>g.id==='alumni');assert.ok(graduate);assert.equal(graduate.members.length,2);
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
 const hungAffiliation=lang==='vi'?'Trung tâm Nhiệt đới Việt - Nga':'Vietnam–Russia Tropical Center';
 assert.equal(students.members.find(p=>p.photo==='../assets/le-bao-hung.jpg')?.affiliation,hungAffiliation);
 assert.equal(container.innerHTML.split(`<p class="person-affiliation">${hungAffiliation}</p>`).length,2);
 const affiliation=lang==='vi'?'Khoa Hóa học, Đại học Công nghiệp Hà Nội':'Faculty of Chemistry, Hanoi University of Industry';
 assert.equal(container.innerHTML.split(`<p class="person-affiliation">${affiliation}</p>`).length,2);
 assert.equal(graduate.section,lang==='vi'?'Học viên đã tốt nghiệp':'Alumni');
 assert.ok(container.innerHTML.includes('<h3 class="alumni-year">2020</h3><article class="graduate-card">'));
 const phuong=graduate.members.find(p=>p.graduationYear===2018);
 assert.equal(phuong.name,lang==='vi'?'TS. Vũ Đình Phương':'Dr. Vu Dinh Phuong');
 assert.equal(phuong.photo,'../assets/vu-dinh-phuong.jpg');
 const card=container.innerHTML.split('<h3 class="alumni-year">2018</h3>')[1].split('</article>')[0];
 assert.ok(card.includes(`<h4>${phuong.name}</h4>`) && card.includes(`src="${phuong.photo}"`) && card.includes(`alt="${phuong.alt}"`));
 assert.ok(card.includes(phuong.thesisTitle.replace('BiTaO4','BiTaO<sub>4</sub>')));
 assert.ok(!card.includes('<figcaption>') && !card.includes('<time') && !card.includes(duc.defense.school));
 assert.equal((container.innerHTML.match(/<article /g)||[]).length,25);
 assert.ok(container.innerHTML.includes('id="alumni"') && container.innerHTML.includes('datetime="2020-05-28"'));
 assert.ok(container.innerHTML.includes(`href="${duc.photo}"`) && container.innerHTML.includes(`src="${duc.photo}"`) && container.innerHTML.includes(duc.defense.alt));
 assert.ok(container.innerHTML.includes('La<sub>2</sub>O<sub>3</sub>') && container.innerHTML.includes('CeO<sub>2</sub>'));
 const taName=lang==='vi'?'ThS. Phùng Đình Tá':'MSc. Phung Dinh Ta';
 const ta=groups[1].members.find(p=>p.name===taName);
 assert.equal(ta?.role,lang==='vi'?'Cán bộ hợp đồng':'Contract staff');
 assert.equal(ta.employment,lang==='vi'?'Hợp đồng':'Contract staff');
 assert.ok(container.innerHTML.includes(`<img class="avatar-photo" src="../assets/phung-dinh-ta.jpg" alt="${taName}" /><h3>${taName}</h3><p class="person-role">${ta.role}</p><span class="employment-badge">${ta.employment}</span>`));
 assert.equal((container.innerHTML.match(/employment-badge/g)||[]).length,4);
 assert.ok(!container.innerHTML.includes('undefined'));assert.ok(!container.innerHTML.includes('<p></p>'));
 assert.ok(!container.innerHTML.includes('will be updated'));
 // Exercise multiple cohorts without modifying the published roster.
 graduate.members.push({...duc,graduationYear:2024},{...duc,graduationYear:2024});
 vm.runInContext(`renderList(container,'peopleList','${lang}')`,context);
 assert.deepEqual([...container.innerHTML.matchAll(/class="alumni-year">(\d+)|class="graduate-card"/g)].map(m=>m[1]||'card'),['2024','card','card','2020','card','2018','card']);
 graduate.members.splice(2);
 for(const p of people){if(p.photo)assert.ok(fs.existsSync('pages/'+p.photo),p.photo);}
}
for(const name of ['research-fields','research-fields-en','research-fields-mobile','research-fields-en-mobile']){
 const svg=fs.readFileSync(`assets/${name}.svg`,'utf8');assert.ok(svg.includes('<title id="title">'));
 assert.deepEqual([...svg.matchAll(/data-field="([^"]+)"/g)].map(m=>m[1]),
   ['rare-earths','hydrometallurgy','nanomaterials','industrial-waste','chemical-analysis']);
}
assert.ok(fs.readFileSync('index.html','utf8').includes('data-hero-mobile'));
console.log('PASS: bilingual rendering, 25 cards/language, names, employment, local photos, four five-direction SVGs.');
