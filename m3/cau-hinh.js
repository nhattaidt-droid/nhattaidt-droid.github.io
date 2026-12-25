// Thứ tự lắp, hướng đưa vào (nhân bán kính máy), màu từng cụm. g = hai số đầu của tên cụm SolidWorks.
window.MAY={
doas:{yaw:.62,pit:.36,cat:[0,0,1],cum:[
 {ten:'Chân đế',g:['02'],d:[0,-.7,0],mau:'#33424c'},
 {ten:'Khung nhôm',g:['01'],d:[0,.9,0],mau:{'40,46,54':'#ef6d3c','*':'#c9d3da'}},
 {ten:'Máng nước',g:['07'],d:[0,0,1.1],mau:{'232,220,190':'#e9dcb8','*':'#5aa9c6'}},
 {ten:'Vách ngăn',g:['05'],d:[0,1,0],mau:'#8fa3b0'},
 {ten:'Khung đỡ coil',g:['06'],d:[0,0,1.2],mau:'#ef8a4c'},
 {ten:'Khung lọc',g:['08'],d:[0,0,1.2],mau:'#58b28e'},
 {ten:'Panel PU 25 mm',g:['03'],d:[0,.15,.9],xoe:.9,vo:1,mau:{'238,205,120':'#f2c75c','*':'#f6f8f8'}},
 {ten:'Cổ gió',g:['04'],d:[.9,0,0],xoe:.5,mau:'#2f7f9b'},
 {ten:'Chụp dàn nóng',g:['09'],d:[0,0,-1],vo:1,mau:'#dfe7ea'}]},
odu:{yaw:.6,pit:.36,gan:1.08,exz:1.5,cum:[
 {ten:'Khung đế',g:['01'],d:[0,-.7,0],mau:'#2b3942'},
 {ten:'Khung đứng',g:['02'],d:[0,1,0],mau:'#5c6f7b'},
 {ten:'Máy nén',g:['06'],d:[0,0,1.2],mau:'#1d6f93'},
 {ten:'Bình, van',g:['07'],d:[-1.1,0,0],mau:'#58b28e'},
 {ten:'Ống đồng',g:['08'],d:[0,.9,.4],mau:'#d9793f'},
 {ten:'Dàn ngưng',g:['04'],d:[0,1.2,0],mau:'#c3ced4'},
 {ten:'Hộp điện',g:['09'],d:[1.1,0,0],mau:{'150,150,150':'#f2c75c','*':'#33424c'}},
 {ten:'Vỏ, nắp',g:['03'],d:[0,0,1],xoe:.8,vo:1,mau:'#f3f6f6'},
 {ten:'Quạt',g:['05'],d:[0,1,0],mau:{'0,151,215':'#9fd8ec','227,227,227':'#f3f6f6','*':'#22313a'}}]},
g4:{yaw:.7,pit:.45,cum:[
 {ten:'Phòng sấy',g:['01'],d:[0,-.6,0],vo:1,mau:'#eef3f4'},
 {ten:'Dàn nóng',g:['02'],d:[0,.8,0],mau:'#e4683a'},
 {ten:'Cụm quạt',g:['03'],d:[0,.9,0],mau:'#58b28e'},
 {ten:'Cụm dàn lạnh chạy trong',g:['06'],d:[.9,0,0],mau:'#3f9cc0'},
 {ten:'HRV',g:['05'],d:[0,.9,0],mau:'#f2c75c'},
 {ten:'Cụm dàn lạnh chạy ngoài',g:['07'],d:[-.9,0,0],mau:'#1d6f93'},
 {ten:'Tủ điện',g:['08'],d:[-.9,0,0],mau:'#8fa3b0'},
 {ten:'Xe sấy',g:['04'],d:[0,0,1],mau:'#4b5f6b'}]}};
// Đường gió (toạ độ mét trong file tổng). c = màu đầu, màu cuối; mo = cụm đang nghỉ thì vẽ nhạt
{const L='#2f9cc4',H='#e4552a',A='#8a6fb0',TUAN={p:[[1.75,1.15,.95],[2.25,1.2,.95],[2.32,2.1,.95],[2.1,2.72,.95],[0,2.78,.95],[-1.7,2.75,.95],[-2.28,2.3,.95],[-2.25,1.15,.95],[-1.8,1.1,.95]],c:[A,A]},NONG={p:[[-1.55,1.15,.95],[-.9,1.15,.95],[.2,1.15,.95],[1.55,1.15,.95]],c:[H,A],w:1.3};
MAY.cd={...MAY.g4,yaw:.32,pit:.2,gan:.7,rong:1.42,catsau:.36,nhin:[0,-.02,0],cum:MAY.g4.cum.map((c,i)=>({...c,khongcat:i>0,vo:0})),
trong:{mo:[5,6],duong:[NONG,TUAN,{p:[[2.2,.8,.95],[2.7,.85,1.1],[3.3,.95,1.15],[3.95,1.3,.9],[3.75,2.3,.7],[3.2,2.95,.6],[2.3,2.95,.8],[1.4,2.92,.9]],c:[A,L]}],
 nhan:[{p:[3.1,-.05,.9],h:'<b>Cụm dàn lạnh chạy trong</b><span class="t">36 °C, ẩm 60 %</span> → <span class="l">16,5 °C, ẩm 98,7 %</span>'},{p:[-1.75,3.5,.6],h:'<b>Dàn nóng</b><span class="l">35 °C</span> → <span class="t">47 °C</span>'}],
 buoc:['Dàn nóng làm nóng gió, quạt thổi ngang các xe khay.','Gió ẩm quay về phía trên trần giả. Một phần rẽ qua cụm dàn lạnh chạy trong.','Nước ngưng lại ở đó và chảy ra ngoài. Gió khô nhập lại với gió về.','HRV đóng, buồng sấy kín. Hợp với ngày lạnh, ẩm.']},
ngoai:{mo:[4],duong:[NONG,TUAN,{p:[[-4.9,1.05,.6],[-4.3,1.05,.5],[-3.95,1.05,.4]],c:[H,H]},{p:[[-3.4,1.55,0],[-3.4,2,0],[-3.4,2.5,0]],c:[L,L]},{p:[[1.9,2.5,.5],[1.9,3.1,.5],[2.5,3.3,.5],[3.3,3.32,.5],[4.1,3.32,.5]],c:[A,A]},{p:[[4.1,3.75,-.3],[2.9,3.75,-.3],[1.2,3.6,-.2],[.4,3.3,.2],[.3,2.6,.5]],c:[L,H]}],
 nhan:[{p:[-3.5,-.55,.5],h:'<b>Cụm dàn lạnh chạy ngoài</b>lấy nhiệt từ gió trời'},{p:[2.3,4.15,0],h:'<b>HRV mở</b>gió ẩm ra, gió tươi vào'},{p:[-1.75,3.5,.6],h:'<b>Dàn nóng</b>nhận nhiệt từ cụm chạy ngoài'}],
 buoc:['Cụm dàn lạnh ngoài trời lấy nhiệt của gió trời, đưa về dàn nóng.','Gió nóng đi ngang các xe khay như ở chế độ kia.','Hơi ẩm thoát qua HRV. HRV giữ lại một phần nhiệt để sưởi gió tươi đi vào.','Hợp với ngày nóng, khô. Khi mới gia nhiệt, máy cũng chạy cụm này và đóng HRV.']}}}
