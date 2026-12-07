// Bộ máy dùng chung cho Mau_01 / Mau_02 / Mau_03
const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0'),fmt=d=>`${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const HD=["ĐỐI TƯỢNG ĐƯỢC KIỂM TRA, GIÁM SÁT / VỤ VIỆC","CHỨC VỤ / LOẠI TỔ CHỨC","NỘI DUNG KIỂM TRA, GIÁM SÁT / GIẢI QUYẾT ĐƠN","KẾT QUẢ THỰC HIỆN / GIẢI QUYẾT"];
function initMau(C){
  const dv=new URLSearchParams(location.search).get('dv')||'';
  if(!dv){location.replace('index.html');return;}
  const now=new Date(),m=now.getMonth()+1,y=now.getFullYear(),day=now.getDate(),open=day>=5&&day<=11;
  const pm=m===1?12:m-1,py=m===1?y-1:y,tg=`Tháng ${pad(m)} Năm ${y}`;
  const next=new Date(day<5?y:y,day<5?m-1:m,5);
  $('#app').innerHTML=`
  <header><h1>BÁO CÁO SỐ LIỆU HẰNG THÁNG<br><small>(KIỂM TRA, GIÁM SÁT, THI HÀNH KỶ LUẬT ĐẢNG)</small></h1>
  <p class="sub">${C.code} - ${C.sub}</p></header>
  <div class="lock ${open?'':'show'}">⚠️ <b>Hiện đang ngoài thời gian lập báo cáo.</b><br>Thời gian quy định: từ ngày 05 đến ngày 11 hằng tháng (đợt tới: <b>${fmt(next)}</b>). Bạn vẫn có thể lập và gửi báo cáo.</div>
  <div class="card"><div class="row">
   <div><label>${C.unitLabel}:</label><input id="dv" value="${esc(dv)}" readonly><a href="index.html" style="font-size:13px">↩ Chọn đơn vị khác</a></div>
   <div><label>Thời gian báo cáo:</label><input id="tg" value="${tg}" readonly><div class="note">(từ ${fmt(new Date(py,pm-1,9))} đến ${fmt(new Date(y,m-1,10))})</div></div>
   <div><label>Người cập nhật:</label><input id="ng" placeholder="Họ và tên người lập biểu"></div></div>
   <p class="hint">Hướng dẫn: Mỗi cuộc kiểm tra/giám sát hoặc vụ việc phát sinh ghi thành 01 dòng; ghi rõ đối tượng, nội dung và kết quả. Không phát sinh ghi "Không phát sinh" hoặc 0. Chỉ báo cáo nhiệm vụ ${C.done}, không ghi trùng số liệu đơn vị khác hoặc của tháng trước.</p></div>
  ${C.sections.map((s,i)=>`<h2>${s.t}</h2><div class="tw"><table id="t${i}"><thead><tr><th>STT</th>${HD.map((h,j)=>`<th>${j?h:(s.h0||h)}</th>`).join('')}</tr></thead><tbody></tbody></table></div><button class="btn add" data-i="${i}">+ Thêm dòng</button>`).join('')}
  <div class="bar"><button class="btn w" id="bw">📄 Tải Word để lưu</button><button class="btn s" id="bs">📤 Gửi báo cáo</button><a href="index.html"><button class="btn h">🏠 Về trang chủ</button></a></div>
  <div class="ov" id="ov"><div class="box"><h3>📤 Gửi báo cáo lên Drive</h3><p><b>${esc(dv)}</b><br>${tg}</p><div class="st" id="st"></div><div class="acts" id="ac"></div></div></div>
  <footer>ỦY BAN KIỂM TRA ĐẢNG ỦY THANH KHÊ</footer>`;
  const addRow=i=>{const s=C.sections[i],tb=$('#t'+i+' tbody'),n=tb.rows.length,ph=s.r[Math.min(n,s.r.length-1)],tr=tb.insertRow();
    tr.innerHTML=`<td>${n+1}</td>`+ph.map((p,j)=>`<td data-l="${esc(j?HD[j]:(s.h0||HD[0]))}"><textarea rows="${j>1?4:2}" placeholder="${esc(p)}"></textarea></td>`).join('');};
  C.sections.forEach((s,i)=>s.r.forEach(()=>addRow(i)));
  document.querySelectorAll('.add').forEach(b=>b.onclick=()=>addRow(+b.dataset.i));
  const data=()=>C.sections.map((_,i)=>[...$('#t'+i+' tbody').rows].map(r=>[...r.querySelectorAll('textarea')].map(t=>t.value.trim())).filter(r=>r.some(Boolean)));

  const fname=()=>`${C.id}_${dv.replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,'_')}_T${pad(m)}_${y}.docx`;
  async function build(){
    const {Document,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,AlignmentType:A,Packer,TableBorders,PageOrientation,BorderStyle}=docx,F="Times New Roman";
    const tx=(t,o={})=>new TextRun({text:t,font:F,size:o.s||20,bold:o.b,italics:o.i,underline:o.u?{}:undefined});
    const pg=(t,o={})=>new Paragraph({alignment:o.a||A.LEFT,spacing:{before:o.bf||0,after:o.af||0},children:[].concat(t).map(x=>typeof x==='string'?tx(x,o):x)});
    const W=[620,2890,2890,4535,2835],cell=(t,w,o={})=>new TableCell({width:{size:w,type:WidthType.DXA},children:String(t).split('\n').map(l=>pg(l,{a:o.c?A.CENTER:A.LEFT,b:o.b}))});
    const nb={style:BorderStyle.NONE,size:0,color:"FFFFFF"},nob={top:nb,bottom:nb,left:nb,right:nb,insideHorizontal:nb,insideVertical:nb};
    const two=(l,r)=>new Table({width:{size:13770,type:WidthType.DXA},borders:nob,rows:[new TableRow({children:[l,r].map(c=>new TableCell({width:{size:6885,type:WidthType.DXA},borders:{top:nb,bottom:nb,left:nb,right:nb},children:c}))})]});
    const kids=[
      two([pg(C.org1||"ĐẢNG BỘ PHƯỜNG THANH KHÊ",{a:A.CENTER,s:22}),pg(C.org2(dv).toUpperCase(),{a:A.CENTER,b:1,s:22}),pg("*",{a:A.CENTER,b:1})],
          [pg("ĐẢNG CỘNG SẢN VIỆT NAM",{a:A.CENTER,b:1,u:1,s:24}),pg(`Thanh Khê, ngày ${day} tháng ${m} năm ${y}`,{a:A.CENTER,i:1,s:22,bf:80})]),
      pg(C.code,{a:A.RIGHT,b:1,s:22,bf:120}),pg("BÁO CÁO",{a:A.CENTER,b:1,s:28,bf:60}),pg(C.title,{a:A.CENTER,b:1,s:24}),
      pg(`THÁNG ${pad(m)} NĂM ${y}`,{a:A.CENTER,b:1,s:22,af:120}),
      pg(`Tên đơn vị: ${dv}`,{s:28}),pg(`Người cập nhật: ${$('#ng').value.trim()||'.........................'}`,{s:28,af:60}),
      pg(`Hướng dẫn: Mỗi cuộc kiểm tra/giám sát hoặc vụ việc phát sinh ghi thành 01 dòng; ghi rõ đối tượng, nội dung và kết quả. Không phát sinh ghi "Không phát sinh" hoặc 0. Chỉ báo cáo nhiệm vụ ${C.done}, không ghi trùng số liệu đơn vị khác hoặc của tháng trước.`,{i:1,s:24,a:A.JUSTIFIED})];
    data().forEach((rows,i)=>{const s=C.sections[i];
      kids.push(pg(s.t,{b:1,bf:200,af:80}));
      const hdr=new TableRow({tableHeader:true,children:["STT",...HD.map((h,j)=>j?h:(s.h0||h))].map((h,j)=>cell(h,W[j],{c:1,b:1}))});
      const body=(rows.length?rows:[["Không phát sinh","","",""]]).map((r,n)=>new TableRow({cantSplit:true,children:[String(n+1),...r].map((v,j)=>cell(v,W[j],{c:!j}))}));
      kids.push(new Table({width:{size:13770,type:WidthType.DXA},rows:[hdr,...body]}));});
    kids.push(pg("",{af:120}),two([pg("NGƯỜI LẬP BIỂU",{a:A.CENTER,b:1,s:22}),pg("(Ký, ghi rõ họ tên)",{a:A.CENTER,i:1}),pg("",{af:900}),pg($('#ng').value.trim(),{a:A.CENTER,b:1,s:22})],
      [pg(C.sign[0],{a:A.CENTER,b:1,s:22}),pg(C.sign[1],{a:A.CENTER,b:1,s:22}),pg("(Ký, ghi rõ họ tên)",{a:A.CENTER,i:1})]));
    return Packer.toBlob(new Document({styles:{default:{document:{run:{font:F,size:20}}}},sections:[{properties:{page:{size:{width:12240,height:15840,orientation:PageOrientation.LANDSCAPE},margin:{top:737,bottom:737,left:680,right:680}}},children:kids}]}));
  }
  $('#bw').onclick=async()=>{const b=await build(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fname();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
  const btns=`<button class="btn s" id="go">✅ Xác nhận gửi</button><button class="btn h" id="cx">Hủy</button>`;
  $('#bs').onclick=()=>{if(!$('#ng').value.trim()){alert('Vui lòng nhập Người cập nhật!');$('#ng').focus();return;}$('#st').textContent='';$('#ac').innerHTML=btns;$('#ov').classList.add('open');
    $('#cx').onclick=()=>$('#ov').classList.remove('open');
    const send=async()=>{const st=$('#st');st.className='st';st.textContent='⏳ Đang tạo file và gửi...';$('#ac').innerHTML='';
      try{const blob=await build(),b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});
        const stats=data().map(r=>r.length);
        const res=await fetch('/api/proxy',{method:'POST',body:JSON.stringify({loaiMau:C.id,donvi:dv,nguoiCapNhat:$('#ng').value.trim(),thoigian:tg,thang:m,nam:y,fileName:fname(),fileBase64:b64,thongKe:stats})});
        let j;try{j=await res.json()}catch{throw new Error('Máy chủ không trả về dữ liệu hợp lệ (HTTP '+res.status+'). Kiểm tra Worker và biến GAS_URL, GAS_KEY.')}if(!j.success)throw new Error(j.message);
        st.className='st ok';st.innerHTML=`${j.message}<br><a href="${j.fileUrl}" target="_blank">📄 Xem file trên Drive</a>`;$('#ac').innerHTML=`<a href="index.html"><button class="btn h">🏠 Về trang chủ</button></a>`;
      }catch(e){st.className='st err';st.textContent='❌ Lỗi: '+e.message;$('#ac').innerHTML=btns;$('#cx').onclick=()=>$('#ov').classList.remove('open');$('#go').onclick=send;}};$('#go').onclick=send;};
}
