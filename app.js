'use strict';

// Local storage keys
const LS = {
	students: 'attend_students',
	teachers: 'attend_teachers',
	schedules: 'attend_schedules',
	adjustments: 'attend_adjustments',
	makeups: 'attend_makeups',
	lang: 'attend_lang'
};

// State
let state = {
	students: [],
	teachers: [],
	schedules: [],
	adjustments: [],
	makeups: [],
	lang: localStorage.getItem(LS.lang) || 'zh',
	makeupFilterPendingOnly: false,
	editingMakeupId: null
};

// Helpers
function uid() {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function saveAll() {
	localStorage.setItem(LS.students, JSON.stringify(state.students));
	localStorage.setItem(LS.teachers, JSON.stringify(state.teachers));
	localStorage.setItem(LS.schedules, JSON.stringify(state.schedules));
	localStorage.setItem(LS.adjustments, JSON.stringify(state.adjustments));
	localStorage.setItem(LS.makeups, JSON.stringify(state.makeups));
}
function loadAll() {
	state.students = JSON.parse(localStorage.getItem(LS.students) || '[]');
	state.teachers = JSON.parse(localStorage.getItem(LS.teachers) || '[]');
	state.schedules = JSON.parse(localStorage.getItem(LS.schedules) || '[]');
	state.adjustments = JSON.parse(localStorage.getItem(LS.adjustments) || '[]');
	state.makeups = JSON.parse(localStorage.getItem(LS.makeups) || '[]');
}

// Language
function setLang(lang) {
	state.lang = lang;
	localStorage.setItem(LS.lang, lang);
	document.getElementById('langZh').classList.toggle('active', lang === 'zh');
	document.getElementById('langEn').classList.toggle('active', lang === 'en');
	translateUI();
}
function t(zh, en) { return state.lang === 'zh' ? zh : en; }
function translateUI() {
	document.getElementById('appTitle').textContent = t('老师缺课/补课与结账系统', 'Teacher Absence/Makeup & Billing System');
	document.getElementById('tabBase').textContent = t('基础信息', 'Base Info');
	document.getElementById('tabAdjust').textContent = t('时间调整', 'Adjustment');
	document.getElementById('tabMakeup').textContent = t('补课管理', 'Makeup');
	renderTables();
	renderSelects();
}

// Tabs
function switchTab(key) {
	document.getElementById('panelBase').style.display = key === 'base' ? '' : 'none';
	document.getElementById('panelAdjust').style.display = key === 'adjust' ? '' : 'none';
	document.getElementById('panelMakeup').style.display = key === 'makeup' ? '' : 'none';
	document.getElementById('tabBase').classList.toggle('active', key === 'base');
	document.getElementById('tabAdjust').classList.toggle('active', key === 'adjust');
	document.getElementById('tabMakeup').classList.toggle('active', key === 'makeup');
}

// Base: Students
function resetStudentForm() {
	document.getElementById('stuName').value = '';
	document.getElementById('stuGrade').value = '';
	document.getElementById('stuType').value = '';
	document.getElementById('stuFee').value = '';
	document.getElementById('stuTotal').value = '';
	document.getElementById('stuParent').value = '';
}
function saveStudent() {
	const student = {
		id: uid(),
		name: document.getElementById('stuName').value.trim(),
		grade: document.getElementById('stuGrade').value.trim(),
		type: document.getElementById('stuType').value.trim(),
		fee: Number(document.getElementById('stuFee').value) || 0,
		total: Number(document.getElementById('stuTotal').value) || 0,
		parent: document.getElementById('stuParent').value.trim()
	};
	if (!student.name) { alert(t('请填写学生姓名', 'Please input student name')); return; }
	state.students.push(student);
	saveAll();
	renderTables();
	renderSelects();
	resetStudentForm();
}
function clearBaseData() {
	if (!confirm(t('确认清空所有学生数据？','Confirm clear all students data?'))) return;
	state.students = [];
	saveAll();
	renderTables();
	renderSelects();
	resetStudentForm();
}

// Base: Teachers
function resetTeacherForm() {
	document.getElementById('tName').value = '';
	document.getElementById('tSubject').value = '';
	document.getElementById('tAvail').value = '';
}
function saveTeacher() {
	const teacher = {
		id: uid(),
		name: document.getElementById('tName').value.trim(),
		subject: document.getElementById('tSubject').value.trim(),
		avail: document.getElementById('tAvail').value.trim()
	};
	if (!teacher.name) { alert(t('请填写老师姓名', 'Please input teacher name')); return; }
	state.teachers.push(teacher);
	saveAll();
	renderTables();
	renderSelects();
	resetTeacherForm();
}

// Base: Weekly schedule
function resetScheduleForm() {
	document.getElementById('scStudent').value = '';
	document.getElementById('scTeacher').value = '';
	document.getElementById('scWeekday').value = '3';
	document.getElementById('scTime').value = '';
	document.getElementById('scMode').value = 'offline';
}
function saveSchedule() {
	const sc = {
		id: uid(),
		studentId: document.getElementById('scStudent').value,
		teacherId: document.getElementById('scTeacher').value,
		weekday: Number(document.getElementById('scWeekday').value),
		time: document.getElementById('scTime').value.trim(),
		mode: document.getElementById('scMode').value
	};
	if (!sc.studentId || !sc.teacherId || !sc.time) { alert(t('请完善课表信息', 'Please complete schedule info')); return; }
	state.schedules.push(sc);
	saveAll();
	renderTables();
	resetScheduleForm();
}

// Adjustments
function resetAdjustForm() {
	document.getElementById('adInitiator').value = 'teacher';
	document.getElementById('adReason').value = '';
	document.getElementById('adStudent').value = '';
	document.getElementById('adOldDate').value = '';
	document.getElementById('adOldTime').value = '';
	document.getElementById('adOldTeacher').value = '';
	document.getElementById('adNewDate').value = '';
	document.getElementById('adNewTime').value = '';
	document.getElementById('adNewTeacher').value = '';
	document.getElementById('adStatus').value = 'confirmed';
}
function saveAdjustment() {
	const ad = {
		id: uid(),
		initiator: document.getElementById('adInitiator').value,
		reason: document.getElementById('adReason').value.trim(),
		studentId: document.getElementById('adStudent').value,
		oldDate: document.getElementById('adOldDate').value,
		oldTime: document.getElementById('adOldTime').value.trim(),
		oldTeacherName: document.getElementById('adOldTeacher').value.trim(),
		newDate: document.getElementById('adNewDate').value,
		newTime: document.getElementById('adNewTime').value.trim(),
		newTeacherName: document.getElementById('adNewTeacher').value.trim() || null,
		status: document.getElementById('adStatus').value
	};
	if (!ad.studentId || !ad.oldDate || !ad.oldTime) { alert(t('请填写原课程信息', 'Please fill old course info')); return; }
	if (ad.status === 'to-makeup') {
		state.makeups.push({
			id: uid(),
			studentId: ad.studentId,
			absentDate: ad.oldDate,
			makeupDate: '',
			makeupTime: '',
			teacherName: ad.oldTeacherName,
			status: 'pending',
			fromAdjustmentId: ad.id
		});
	}
	state.adjustments.push(ad);
	saveAll();
	renderTables();
	resetAdjustForm();
}

// Makeups
function resetMakeupForm() {
	state.editingMakeupId = null;
	document.getElementById('mkStudent').value = '';
	document.getElementById('mkAbsentDate').value = '';
	document.getElementById('mkDate').value = '';
	document.getElementById('mkTime').value = '';
	document.getElementById('mkTeacher').value = '';
	document.getElementById('mkStatus').value = 'pending';
	// 恢复按钮文本
	const saveBtn = document.getElementById('mkSaveBtn');
	if (saveBtn) {
		saveBtn.textContent = t('保存', 'Save');
	}
}
function saveMakeup() {
	const mk = {
		id: state.editingMakeupId || uid(),
		studentId: document.getElementById('mkStudent').value,
		absentDate: document.getElementById('mkAbsentDate').value,
		makeupDate: document.getElementById('mkDate').value,
		makeupTime: document.getElementById('mkTime').value.trim(),
		teacherName: document.getElementById('mkTeacher').value.trim(),
		status: document.getElementById('mkStatus').value
	};
	if (!mk.studentId || !mk.absentDate) { alert(t('请填写缺课日期与学生', 'Please fill absent date and student')); return; }
	
	if (state.editingMakeupId) {
		// 更新现有记录
		const index = state.makeups.findIndex(m => m.id === state.editingMakeupId);
		if (index !== -1) {
			state.makeups[index] = mk;
		}
		state.editingMakeupId = null;
	} else {
		// 添加新记录
		state.makeups.push(mk);
	}
	saveAll();
	renderTables();
	resetMakeupForm();
	// 切换到补课管理标签页
	switchTab('makeup');
}
function editMakeup(id) {
	const mk = state.makeups.find(m => m.id === id);
	if (!mk) return;
	
	// 切换到补课管理标签页
	switchTab('makeup');
	
	// 填充表单
	state.editingMakeupId = id;
	document.getElementById('mkStudent').value = mk.studentId || '';
	document.getElementById('mkAbsentDate').value = mk.absentDate || '';
	document.getElementById('mkDate').value = mk.makeupDate || '';
	document.getElementById('mkTime').value = mk.makeupTime || '';
	document.getElementById('mkTeacher').value = mk.teacherName || '';
	document.getElementById('mkStatus').value = mk.status || 'pending';
	
	// 更新按钮文本
	const saveBtn = document.getElementById('mkSaveBtn');
	if (saveBtn) {
		saveBtn.textContent = t('更新', 'Update');
	}
	
	// 刷新选择框
	renderSelects();
	
	// 滚动到表单位置
	setTimeout(() => {
		document.getElementById('mkStudent').scrollIntoView({ behavior: 'smooth', block: 'center' });
	}, 100);
}
function filterMakeupPending() { state.makeupFilterPendingOnly = true; renderMakeups(); }
function filterMakeupAll() { state.makeupFilterPendingOnly = false; renderMakeups(); }

// Renderers
function renderTables() {
	renderStudents();
	renderAdjustments();
	renderMakeups();
}
function renderStudents() {
	const el = document.getElementById('tblStudents');
	el.innerHTML = '<tr><th>' + t('学生', 'Student') + '</th><th>' + t('类型', 'Type') + '</th><th>' + t('单次费用', 'Fee') + '</th><th>' + t('总报课', 'Total') + '</th></tr>' +
		state.students.map(s => '<tr><td>' + s.name + '</td><td>' + (s.type||'') + '</td><td>' + (s.fee||0) + '</td><td>' + (s.total||0) + '</td></tr>').join('');
}
function renderTeachers() {
	const el = document.getElementById('tblTeachers');
	el.innerHTML = '<tr><th>' + t('老师', 'Teacher') + '</th><th>' + t('科目', 'Subject') + '</th><th>' + t('可上课时间段', 'Avail. Slot') + '</th></tr>' +
		state.teachers.map(s => '<tr><td>' + s.name + '</td><td>' + (s.subject||'') + '</td><td>' + (s.avail||'') + '</td></tr>').join('');
}
function renderSchedules() {
	const el = document.getElementById('tblSchedules');
	const weekdayName = n => ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][n-1];
	el.innerHTML = '<tr><th>' + t('学生', 'Student') + '</th><th>' + t('老师', 'Teacher') + '</th><th>' + t('每周', 'Weekday') + '</th><th>' + t('时间', 'Time') + '</th><th>' + t('形式', 'Mode') + '</th></tr>' +
		state.schedules.map(sc => {
			const stu = state.students.find(s => s.id === sc.studentId);
			const tea = state.teachers.find(s => s.id === sc.teacherId);
			return '<tr><td>' + (stu?.name||'') + '</td><td>' + (tea?.name||'') + '</td><td>' + weekdayName(sc.weekday) + '</td><td>' + sc.time + '</td><td>' + (sc.mode==='offline'?t('线下','Offline'):t('线上','Online')) + '</td></tr>';
		}).join('');
}
function renderAdjustments() {
	const el = document.getElementById('tblAdjustments');
	el.innerHTML = '<tr><th>' + t('学生','Student') + '</th><th>' + t('发起','By') + '</th><th>' + t('原时间','Old') + '</th><th>' + t('新时间','New') + '</th><th>' + t('状态','Status') + '</th></tr>' +
		state.adjustments.map(a => {
			const stu = state.students.find(s => s.id === a.studentId);
			const oldT = a.oldTeacherName || (a.oldTeacherId ? (state.teachers.find(s => s.id === a.oldTeacherId)?.name || '') : '');
			const newT = a.newTeacherName || (a.newTeacherId ? (state.teachers.find(s => s.id === a.newTeacherId)?.name || '') : oldT);
			const pill = a.status==='confirmed' ? '<span class="pill pill-green">' + t('已确认','Confirmed') + '</span>' : '<span class="pill pill-amber">' + t('待补课','To-Makeup') + '</span>';
			return '<tr><td>' + (stu?.name||'') + '</td><td>' + (a.initiator==='teacher'?t('老师','Teacher'):t('家长','Parent')) + '</td><td>' + a.oldDate + ' ' + a.oldTime + ' ' + (oldT ? ' ' + oldT : '') + '</td><td>' + (a.newDate||'-') + ' ' + (a.newTime||'') + ' ' + (newT ? ' ' + newT : '') + '</td><td>' + pill + '</td></tr>';
		}).join('');
}
function renderMakeups() {
	const el = document.getElementById('tblMakeups');
	const kw = (document.getElementById('mkSearch')?.value||'').toLowerCase();
	const list = state.makeups.filter(m => {
		const stu = state.students.find(s => s.id === m.studentId);
		if (state.makeupFilterPendingOnly && m.status !== 'pending') return false;
		if (kw && !(stu?.name||'').toLowerCase().includes(kw)) return false;
		return true;
	});
	el.innerHTML = '<tr><th>' + t('学生','Student') + '</th><th>' + t('缺课','Absent') + '</th><th>' + t('补课','Makeup') + '</th><th>' + t('老师','Teacher') + '</th><th>' + t('状态','Status') + '</th><th>' + t('操作','Action') + '</th></tr>' +
		list.map(m => {
			const stu = state.students.find(s => s.id === m.studentId)?.name || '';
			const tea = m.teacherName || (m.teacherId ? (state.teachers.find(s => s.id === m.teacherId)?.name || '') : '');
			const pill = m.status==='done' ? '<span class="pill pill-green">' + t('已完成','Done') + '</span>' : '<span class="pill pill-amber">' + t('待完成','Pending') + '</span>';
			const makeupText = (m.makeupDate?m.makeupDate:'-') + ' ' + (m.makeupTime||'');
			const markDoneBtn = m.status==='pending' ? '<button class="btn btn-primary" onclick="markMakeupDone(\'' + m.id + '\')" style="padding:4px 12px; font-size:12px; margin-right:4px;">' + t('标记已完成','Mark Done') + '</button>' : '';
			const editBtn = m.status==='done' ? '<button class="btn btn-outline" onclick="editMakeup(\'' + m.id + '\')" style="padding:4px 12px; font-size:12px; margin-right:4px;">' + t('编辑','Edit') + '</button>' : '';
			const deleteBtn = '<button class="btn btn-danger" onclick="deleteMakeup(\'' + m.id + '\')" style="padding:4px 12px; font-size:12px;">' + t('删除','Delete') + '</button>';
			const actionBtns = '<div style="display:flex; gap:4px; align-items:center;">' + markDoneBtn + editBtn + deleteBtn + '</div>';
			return '<tr><td>' + stu + '</td><td>' + (m.absentDate||'') + '</td><td>' + makeupText + '</td><td>' + tea + '</td><td>' + pill + '</td><td>' + actionBtns + '</td></tr>';
		}).join('');
}
function markMakeupDone(id) {
	const mk = state.makeups.find(m => m.id === id);
	if (mk) {
		mk.status = 'done';
		saveAll();
		renderMakeups();
	}
}
function deleteMakeup(id) {
	if (!confirm(t('确认删除这条补课记录？','Confirm delete this makeup record?'))) return;
	const index = state.makeups.findIndex(m => m.id === id);
	if (index !== -1) {
		state.makeups.splice(index, 1);
		saveAll();
		renderMakeups();
	}
}

function renderSelects() {
	const fill = (id, arr, getVal, getText) => {
		const el = document.getElementById(id); if (!el) return;
		el.innerHTML = '<option value="">' + t('请选择','Select') + '</option>' + arr.map(x => '<option value="' + getVal(x) + '">' + getText(x) + '</option>').join('');
	};
	fill('adStudent', state.students, x => x.id, x => x.name);
	fill('mkStudent', state.students, x => x.id, x => x.name);
}

// Init
(function init() {
	loadAll();
	setLang(state.lang);
	switchTab('base');
	renderTables();
	renderSelects();
})();

function clearAllData() {
	if (!confirm(t('确认清空所有数据（学生/老师/课表/调整/补课）？','Confirm clear ALL data (students/teachers/schedules/adjustments/makeups)?'))) return;
	state.students = [];
	state.teachers = [];
	state.schedules = [];
	state.adjustments = [];
	state.makeups = [];
	saveAll();
	renderTables();
	renderSelects();
	resetStudentForm();
	resetTeacherForm();
	resetScheduleForm();
	resetAdjustForm();
	resetMakeupForm();
	alert(t('已清空所有数据','All data cleared'));
}

// 数据导出/导入
function exportData() {
	try {
		// 检查SheetJS是否加载
		if (typeof XLSX === 'undefined') {
			alert(t('Excel库加载失败，请刷新页面重试','Excel library failed to load, please refresh the page'));
			return;
		}
		
		const wb = XLSX.utils.book_new();
		const dateStr = new Date().toISOString().split('T')[0];
		
		// 1. 学生信息工作表
		if (state.students.length > 0) {
			const studentsData = state.students.map(s => ({
				'姓名': s.name || '',
				'年级': s.grade || '',
				'报课类型': s.type || '',
				'单次课费用': s.fee || 0,
				'总报课节数': s.total || 0,
				'家长联系方式': s.parent || ''
			}));
			const ws1 = XLSX.utils.json_to_sheet(studentsData);
			XLSX.utils.book_append_sheet(wb, ws1, '学生信息');
		}
		
		// 2. 时间调整工作表
		if (state.adjustments.length > 0) {
			const adjustmentsData = state.adjustments.map(a => {
				const stu = state.students.find(s => s.id === a.studentId);
				return {
					'学生': stu ? stu.name : '',
					'发起方': a.initiator === 'teacher' ? '老师' : '家长',
					'原因': a.reason || '',
					'原日期': a.oldDate || '',
					'原时间': a.oldTime || '',
					'原老师': a.oldTeacherName || '',
					'新日期': a.newDate || '',
					'新时间': a.newTime || '',
					'新老师': a.newTeacherName || '',
					'状态': a.status === 'confirmed' ? '已确认' : '待补课'
				};
			});
			const ws2 = XLSX.utils.json_to_sheet(adjustmentsData);
			XLSX.utils.book_append_sheet(wb, ws2, '时间调整');
		}
		
		// 3. 补课管理工作表
		if (state.makeups.length > 0) {
			const makeupsData = state.makeups.map(m => {
				const stu = state.students.find(s => s.id === m.studentId);
				return {
					'学生': stu ? stu.name : '',
					'缺课日期': m.absentDate || '',
					'补课日期': m.makeupDate || '',
					'补课时间': m.makeupTime || '',
					'补课老师': m.teacherName || '',
					'状态': m.status === 'done' ? '已完成' : '待完成'
				};
			});
			const ws3 = XLSX.utils.json_to_sheet(makeupsData);
			XLSX.utils.book_append_sheet(wb, ws3, '补课管理');
		}
		
		// 导出Excel文件
		XLSX.writeFile(wb, '补课管理系统-' + dateStr + '.xlsx');
		alert(t('数据已导出为Excel文件！请妥善保管备份文件。','Data exported to Excel! Please keep the backup file safe.'));
	} catch(err) {
		console.error('Export error:', err);
		alert(t('导出失败，请重试','Export failed, please try again'));
	}
}
function importData(event) {
	const file = event.target.files[0];
	if (!file) return;
	
	const reader = new FileReader();
	reader.onload = function(e) {
		try {
			const data = JSON.parse(e.target.result);
			if (!confirm(t('导入数据将覆盖当前所有记录，确认继续？','Importing data will overwrite all current records. Continue?'))) {
				event.target.value = '';
				return;
			}
			
			if (data.students) state.students = data.students;
			if (data.teachers) state.teachers = data.teachers;
			if (data.schedules) state.schedules = data.schedules;
			if (data.adjustments) state.adjustments = data.adjustments;
			if (data.makeups) state.makeups = data.makeups;
			
			saveAll();
			renderTables();
			renderSelects();
			alert(t('数据导入成功！','Data imported successfully!'));
		} catch(err) {
			alert(t('导入失败：文件格式错误','Import failed: Invalid file format'));
			console.error(err);
		}
		event.target.value = '';
	};
	reader.readAsText(file);
}
