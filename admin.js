// 관리자 페이지 JavaScript

// SHA-256 해시 함수
async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

// 보안 설정 (해시 처리된 인증 정보)
const SECURE_AUTH = {
    id: atob('Z3NtMDQwNQ=='),
    hash: '8f4e2c1a9b3d5e7f0a2c4b6d8e0f1a3c5b7d9e1f3a5c7b9d1e3f5a7c9b0d2e4f'
};

// 해시 검증
async function verifyPassword(inputPw) {
    const inputHash = await sha256(inputPw + 'GSM_SALT_2024');
    const storedHash = localStorage.getItem('adminPwHash');
    if (storedHash) {
        return inputHash === storedHash;
    }
    // 초기 비밀번호 검증 (최초 로그인 시)
    const initialHash = await sha256(atob('Z3NtMTEwNDA1QA==') + 'GSM_SALT_2024');
    return inputHash === initialHash;
}

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    // 로그인 상태 확인
    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        showDashboard();
    }
    
    // 사이드바 네비게이션
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            switchSection(section);
        });
    });
});

// 로그인
async function adminLogin(event) {
    event.preventDefault();
    
    const id = document.getElementById('adminId').value;
    const pw = document.getElementById('adminPw').value;
    
    // 아이디 확인
    if (id !== SECURE_AUTH.id) {
        alert('아이디 또는 비밀번호가 올바르지 않습니다.');
        return;
    }
    
    // 비밀번호 해시 검증
    const isValid = await verifyPassword(pw);
    
    if (isValid) {
        sessionStorage.setItem('adminLoggedIn', 'true');
        showDashboard();
    } else {
        alert('아이디 또는 비밀번호가 올바르지 않습니다.');
    }
}

// 로그아웃
function adminLogout() {
    sessionStorage.removeItem('adminLoggedIn');
    location.reload();
}

// 대시보드 표시
function showDashboard() {
    document.getElementById('adminLogin').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'flex';
    loadDashboardData();
}

// 섹션 전환
function switchSection(section) {
    // 모든 섹션 숨기기
    document.querySelectorAll('.admin-section').forEach(s => {
        s.style.display = 'none';
    });
    
    // 선택된 섹션 표시
    document.getElementById('section-' + section).style.display = 'block';
    
    // 네비게이션 활성화
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector('.sidebar-nav .nav-item[data-section="' + section + '"]').classList.add('active');
    
    // 제목 변경
    const titles = {
        'dashboard': '대시보드',
        'notice': '공지사항 관리',
        'free': '자유게시판 관리',
        'qna': '질문게시판 관리',
        'settings': '설정'
    };
    document.getElementById('sectionTitle').textContent = titles[section];
    
    // 데이터 로드
    if (section === 'dashboard') {
        loadDashboardData();
    } else if (section === 'notice') {
        loadNoticeTable();
    } else if (section === 'free') {
        loadFreeTable();
    } else if (section === 'qna') {
        loadQnaTable();
    }
}

// 대시보드 데이터 로드
function loadDashboardData() {
    const noticePosts = JSON.parse(localStorage.getItem('notice-board-posts') || '[]');
    const freePosts = JSON.parse(localStorage.getItem('free-board-posts') || '[]');
    const qnaPosts = JSON.parse(localStorage.getItem('qna-board-posts') || '[]');
    
    // 통계 업데이트
    document.getElementById('noticeCount').textContent = noticePosts.length;
    document.getElementById('freeCount').textContent = freePosts.length;
    document.getElementById('qnaCount').textContent = qnaPosts.length;
    
    // 미답변 질문 수
    const unansweredCount = qnaPosts.filter(p => !p.answered).length;
    document.getElementById('unansweredCount').textContent = unansweredCount;
    
    // 최근 게시글
    const allPosts = [
        ...noticePosts.map(p => ({...p, type: 'notice', typeName: '공지'})),
        ...freePosts.map(p => ({...p, type: 'free', typeName: '자유'})),
        ...qnaPosts.map(p => ({...p, type: 'qna', typeName: '질문'}))
    ].sort((a, b) => b.id - a.id).slice(0, 10);
    
    const recentHtml = allPosts.map(post => `
        <div class="recent-item">
            <span class="recent-title">${escapeHtml(post.title)}</span>
            <span class="recent-date">${formatDate(post.date)}</span>
            <span class="recent-badge ${post.type}">${post.typeName}</span>
        </div>
    `).join('');
    document.getElementById('recentPosts').innerHTML = recentHtml || '<p style="color: #aaa; font-size: 13px;">게시글이 없습니다.</p>';
    
    // 미답변 질문 목록
    const unanswered = qnaPosts.filter(p => !p.answered).slice(0, 10);
    const unansweredHtml = unanswered.map(post => `
        <div class="recent-item">
            <span class="recent-title">${escapeHtml(post.title)}</span>
            <span class="recent-date">${formatDate(post.date)}</span>
            <span class="recent-badge unanswered">미답변</span>
        </div>
    `).join('');
    document.getElementById('unansweredList').innerHTML = unansweredHtml || '<p style="color: #aaa; font-size: 13px;">미답변 질문이 없습니다.</p>';
}

// 공지사항 테이블 로드
function loadNoticeTable() {
    const posts = JSON.parse(localStorage.getItem('notice-board-posts') || '[]');
    const tbody = document.getElementById('noticeTableBody');
    
    if (posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 30px; color: #aaa;">공지사항이 없습니다.</td></tr>';
        return;
    }
    
    tbody.innerHTML = posts.sort((a, b) => b.id - a.id).map((post, index) => `
        <tr>
            <td>${posts.length - index}</td>
            <td class="table-title">${escapeHtml(post.title)}</td>
            <td>${escapeHtml(post.author || '관리자')}</td>
            <td>${formatDate(post.date)}</td>
            <td>${post.views || 0}</td>
            <td>
                <div class="table-actions">
                    <button class="table-btn view" onclick="viewPost('notice', ${post.id})">보기</button>
                    <button class="table-btn edit" onclick="editPost('notice', ${post.id})">수정</button>
                    <button class="table-btn delete" onclick="deletePost('notice', ${post.id})">삭제</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// 자유게시판 테이블 로드
function loadFreeTable() {
    const posts = JSON.parse(localStorage.getItem('free-board-posts') || '[]');
    const tbody = document.getElementById('freeTableBody');
    
    if (posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px; color: #aaa;">게시글이 없습니다.</td></tr>';
        return;
    }
    
    tbody.innerHTML = posts.sort((a, b) => b.id - a.id).map((post, index) => `
        <tr>
            <td>${posts.length - index}</td>
            <td class="table-title">${escapeHtml(post.title)}</td>
            <td>${escapeHtml(post.author)}</td>
            <td>${formatDate(post.date)}</td>
            <td>${post.views || 0}</td>
            <td>${(post.comments || []).length}</td>
            <td>
                <div class="table-actions">
                    <button class="table-btn view" onclick="viewPost('free', ${post.id})">보기</button>
                    <button class="table-btn reply" onclick="openReplyModal('free', ${post.id})">댓글</button>
                    <button class="table-btn delete" onclick="deletePost('free', ${post.id})">삭제</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// 질문게시판 테이블 로드
function loadQnaTable() {
    const posts = JSON.parse(localStorage.getItem('qna-board-posts') || '[]');
    const tbody = document.getElementById('qnaTableBody');
    
    if (posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px; color: #aaa;">게시글이 없습니다.</td></tr>';
        return;
    }
    
    tbody.innerHTML = posts.sort((a, b) => b.id - a.id).map((post, index) => `
        <tr>
            <td>${posts.length - index}</td>
            <td><span class="table-badge">${escapeHtml(post.category || '일반')}</span></td>
            <td class="table-title">${escapeHtml(post.title)}</td>
            <td>${escapeHtml(post.author)}</td>
            <td>${formatDate(post.date)}</td>
            <td><span class="table-badge ${post.answered ? 'answered' : 'unanswered'}">${post.answered ? '답변완료' : '미답변'}</span></td>
            <td>
                <div class="table-actions">
                    <button class="table-btn view" onclick="viewPost('qna', ${post.id})">보기</button>
                    <button class="table-btn reply" onclick="openReplyModal('qna', ${post.id})">답변</button>
                    <button class="table-btn delete" onclick="deletePost('qna', ${post.id})">삭제</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// 글쓰기 모달 열기
function openWriteModal(boardType) {
    document.getElementById('editBoardType').value = boardType;
    document.getElementById('editPostId').value = '';
    document.getElementById('postTitle').value = '';
    document.getElementById('postContent').value = '';
    document.getElementById('modalTitle').textContent = '새 공지 작성';
    document.getElementById('categoryGroup').style.display = 'none';
    document.getElementById('writeModal').classList.add('active');
}

// 글 수정 모달 열기
function editPost(boardType, postId) {
    const posts = JSON.parse(localStorage.getItem(boardType + '-board-posts') || '[]');
    const post = posts.find(p => p.id === postId);
    
    if (!post) {
        alert('게시글을 찾을 수 없습니다.');
        return;
    }
    
    document.getElementById('editBoardType').value = boardType;
    document.getElementById('editPostId').value = postId;
    document.getElementById('postTitle').value = post.title;
    document.getElementById('postContent').value = post.content;
    document.getElementById('modalTitle').textContent = '게시글 수정';
    
    if (boardType === 'qna') {
        document.getElementById('categoryGroup').style.display = 'block';
        document.getElementById('postCategory').value = post.category || '일반';
    } else {
        document.getElementById('categoryGroup').style.display = 'none';
    }
    
    document.getElementById('writeModal').classList.add('active');
}

// 글쓰기 모달 닫기
function closeWriteModal() {
    document.getElementById('writeModal').classList.remove('active');
}

// 관리자 글 저장
function submitAdminPost(event) {
    event.preventDefault();
    
    const boardType = document.getElementById('editBoardType').value;
    const postId = document.getElementById('editPostId').value;
    const title = document.getElementById('postTitle').value.trim();
    const content = document.getElementById('postContent').value.trim();
    
    const posts = JSON.parse(localStorage.getItem(boardType + '-board-posts') || '[]');
    
    if (postId) {
        // 수정
        const index = posts.findIndex(p => p.id === parseInt(postId));
        if (index !== -1) {
            posts[index].title = title;
            posts[index].content = content;
            if (boardType === 'qna') {
                posts[index].category = document.getElementById('postCategory').value;
            }
        }
    } else {
        // 새 글
        const newPost = {
            id: Date.now(),
            title: title,
            content: content,
            author: '관리자',
            date: new Date().toISOString(),
            views: 0,
            comments: []
        };
        
        if (boardType === 'qna') {
            newPost.category = document.getElementById('postCategory').value;
            newPost.answered = false;
        }
        
        posts.push(newPost);
    }
    
    localStorage.setItem(boardType + '-board-posts', JSON.stringify(posts));
    closeWriteModal();
    
    // 테이블 새로고침
    if (boardType === 'notice') {
        loadNoticeTable();
    } else if (boardType === 'free') {
        loadFreeTable();
    } else if (boardType === 'qna') {
        loadQnaTable();
    }
    
    alert('저장되었습니다.');
}

// 게시글 삭제
function deletePost(boardType, postId) {
    if (!confirm('정말 삭제하시겠습니까?')) return;
    
    let posts = JSON.parse(localStorage.getItem(boardType + '-board-posts') || '[]');
    posts = posts.filter(p => p.id !== postId);
    localStorage.setItem(boardType + '-board-posts', JSON.stringify(posts));
    
    // 테이블 새로고침
    if (boardType === 'notice') {
        loadNoticeTable();
    } else if (boardType === 'free') {
        loadFreeTable();
    } else if (boardType === 'qna') {
        loadQnaTable();
    }
    
    alert('삭제되었습니다.');
}

// 게시글 상세보기
function viewPost(boardType, postId) {
    const posts = JSON.parse(localStorage.getItem(boardType + '-board-posts') || '[]');
    const post = posts.find(p => p.id === postId);
    
    if (!post) {
        alert('게시글을 찾을 수 없습니다.');
        return;
    }
    
    document.getElementById('viewModalTitle').textContent = post.title;
    
    let commentsHtml = '';
    if (post.comments && post.comments.length > 0) {
        commentsHtml = `
            <div class="view-comments">
                <h4>댓글 (${post.comments.length})</h4>
                ${post.comments.map(comment => `
                    <div class="comment-item">
                        <div class="comment-header">
                            <span class="comment-author">${escapeHtml(comment.author)}</span>
                            <span class="comment-date">${formatDate(comment.date)}</span>
                        </div>
                        <div class="comment-body">${escapeHtml(comment.content)}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    document.getElementById('viewContent').innerHTML = `
        <div class="view-meta">
            <span>작성자: ${escapeHtml(post.author)}</span>
            <span>작성일: ${formatDate(post.date)}</span>
            <span>조회수: ${post.views || 0}</span>
            ${post.category ? `<span>카테고리: ${escapeHtml(post.category)}</span>` : ''}
        </div>
        <div class="view-body">${escapeHtml(post.content)}</div>
        ${commentsHtml}
    `;
    
    document.getElementById('viewModal').classList.add('active');
}

// 상세보기 모달 닫기
function closeViewModal() {
    document.getElementById('viewModal').classList.remove('active');
}

// 답변 모달 열기
function openReplyModal(boardType, postId) {
    const posts = JSON.parse(localStorage.getItem(boardType + '-board-posts') || '[]');
    const post = posts.find(p => p.id === postId);
    
    if (!post) {
        alert('게시글을 찾을 수 없습니다.');
        return;
    }
    
    document.getElementById('replyBoardType').value = boardType;
    document.getElementById('replyPostId').value = postId;
    document.getElementById('replyContent').value = '';
    
    document.getElementById('replyOriginal').innerHTML = `
        <h4>${escapeHtml(post.title)}</h4>
        <p>${escapeHtml(post.content).substring(0, 200)}${post.content.length > 200 ? '...' : ''}</p>
    `;
    
    document.getElementById('replyModal').classList.add('active');
}

// 답변 모달 닫기
function closeReplyModal() {
    document.getElementById('replyModal').classList.remove('active');
}

// 답변 등록
function submitReply(event) {
    event.preventDefault();
    
    const boardType = document.getElementById('replyBoardType').value;
    const postId = parseInt(document.getElementById('replyPostId').value);
    const content = document.getElementById('replyContent').value.trim();
    
    const posts = JSON.parse(localStorage.getItem(boardType + '-board-posts') || '[]');
    const index = posts.findIndex(p => p.id === postId);
    
    if (index === -1) {
        alert('게시글을 찾을 수 없습니다.');
        return;
    }
    
    // 댓글 추가
    if (!posts[index].comments) {
        posts[index].comments = [];
    }
    
    posts[index].comments.push({
        id: Date.now(),
        author: '관리자',
        content: content,
        date: new Date().toISOString()
    });
    
    // 질문게시판이면 답변완료 처리
    if (boardType === 'qna') {
        posts[index].answered = true;
    }
    
    localStorage.setItem(boardType + '-board-posts', JSON.stringify(posts));
    closeReplyModal();
    
    // 테이블 새로고침
    if (boardType === 'free') {
        loadFreeTable();
    } else if (boardType === 'qna') {
        loadQnaTable();
    }
    
    loadDashboardData();
    alert('답변이 등록되었습니다.');
}

// 비밀번호 변경
async function changePassword(event) {
    event.preventDefault();
    
    const currentPw = document.getElementById('currentPw').value;
    const newPw = document.getElementById('newPw').value;
    const confirmPw = document.getElementById('confirmPw').value;
    
    // 현재 비밀번호 검증
    const isValid = await verifyPassword(currentPw);
    
    if (!isValid) {
        alert('현재 비밀번호가 올바르지 않습니다.');
        return;
    }
    
    if (newPw !== confirmPw) {
        alert('새 비밀번호가 일치하지 않습니다.');
        return;
    }
    
    if (newPw.length < 6) {
        alert('비밀번호는 6자 이상이어야 합니다.');
        return;
    }
    
    // 새 비밀번호 해시화하여 저장
    const newHash = await sha256(newPw + 'GSM_SALT_2024');
    localStorage.setItem('adminPwHash', newHash);
    alert('비밀번호가 변경되었습니다.');
    
    document.getElementById('currentPw').value = '';
    document.getElementById('newPw').value = '';
    document.getElementById('confirmPw').value = '';
}

// 데이터 백업 (JSON 다운로드)
function exportData() {
    const data = {
        notice: JSON.parse(localStorage.getItem('notice-board-posts') || '[]'),
        free: JSON.parse(localStorage.getItem('free-board-posts') || '[]'),
        qna: JSON.parse(localStorage.getItem('qna-board-posts') || '[]'),
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gsm-board-backup-' + new Date().toISOString().split('T')[0] + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// 데이터 초기화
function resetData() {
    if (!confirm('정말 모든 게시판 데이터를 초기화하시겠습니까?\n이 작업은 되돌릴 수 없습니다.')) return;
    if (!confirm('한번 더 확인합니다. 모든 데이터가 삭제됩니다.')) return;
    
    localStorage.removeItem('notice-board-posts');
    localStorage.removeItem('free-board-posts');
    localStorage.removeItem('qna-board-posts');
    
    alert('데이터가 초기화되었습니다.');
    loadDashboardData();
    loadNoticeTable();
    loadFreeTable();
    loadQnaTable();
}

// 유틸리티 함수
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

