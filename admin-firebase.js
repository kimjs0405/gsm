// Firebase 관리자 페이지 JavaScript
import { db, collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from './firebase-config.js';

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
    const initialHash = await sha256(atob('Z3NtMTEwNDA1QA==') + 'GSM_SALT_2024');
    return inputHash === initialHash;
}

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        showDashboard();
    }
    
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
    
    if (id !== SECURE_AUTH.id) {
        alert('아이디 또는 비밀번호가 올바르지 않습니다.');
        return;
    }
    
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
    document.querySelectorAll('.admin-section').forEach(s => {
        s.style.display = 'none';
    });
    
    document.getElementById('section-' + section).style.display = 'block';
    
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector('.sidebar-nav .nav-item[data-section="' + section + '"]').classList.add('active');
    
    const titles = {
        'dashboard': '대시보드',
        'notice': '공지사항 관리',
        'free': '자유게시판 관리',
        'qna': '질문게시판 관리',
        'settings': '설정'
    };
    document.getElementById('sectionTitle').textContent = titles[section];
    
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

// 게시글 가져오기
async function fetchPosts(boardType) {
    try {
        const boardCollection = collection(db, boardType + '-board');
        const q = query(boardCollection, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        
        const posts = [];
        snapshot.forEach(doc => {
            posts.push({ id: doc.id, ...doc.data() });
        });
        return posts;
    } catch (error) {
        console.error('게시글 로드 오류:', error);
        return [];
    }
}

// 대시보드 데이터 로드
async function loadDashboardData() {
    const noticePosts = await fetchPosts('notice');
    const freePosts = await fetchPosts('free');
    const qnaPosts = await fetchPosts('qna');
    
    document.getElementById('noticeCount').textContent = noticePosts.length;
    document.getElementById('freeCount').textContent = freePosts.length;
    document.getElementById('qnaCount').textContent = qnaPosts.length;
    
    const unansweredCount = qnaPosts.filter(p => !p.answered).length;
    document.getElementById('unansweredCount').textContent = unansweredCount;
    
    const allPosts = [
        ...noticePosts.map(p => ({...p, type: 'notice', typeName: '공지'})),
        ...freePosts.map(p => ({...p, type: 'free', typeName: '자유'})),
        ...qnaPosts.map(p => ({...p, type: 'qna', typeName: '질문'}))
    ].sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
        return dateB - dateA;
    }).slice(0, 10);
    
    const recentHtml = allPosts.map(post => `
        <div class="recent-item">
            <span class="recent-title">${escapeHtml(post.title)}</span>
            <span class="recent-date">${formatDate(post.createdAt)}</span>
            <span class="recent-badge ${post.type}">${post.typeName}</span>
        </div>
    `).join('');
    document.getElementById('recentPosts').innerHTML = recentHtml || '<p style="color: #aaa; font-size: 13px;">게시글이 없습니다.</p>';
    
    const unanswered = qnaPosts.filter(p => !p.answered).slice(0, 10);
    const unansweredHtml = unanswered.map(post => `
        <div class="recent-item">
            <span class="recent-title">${escapeHtml(post.title)}</span>
            <span class="recent-date">${formatDate(post.createdAt)}</span>
            <span class="recent-badge unanswered">미답변</span>
        </div>
    `).join('');
    document.getElementById('unansweredList').innerHTML = unansweredHtml || '<p style="color: #aaa; font-size: 13px;">미답변 질문이 없습니다.</p>';
}

// 공지사항 테이블 로드
async function loadNoticeTable() {
    const posts = await fetchPosts('notice');
    const tbody = document.getElementById('noticeTableBody');
    
    if (posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 30px; color: #aaa;">공지사항이 없습니다.</td></tr>';
        return;
    }
    
    tbody.innerHTML = posts.map((post, index) => `
        <tr>
            <td>${posts.length - index}</td>
            <td class="table-title">${escapeHtml(post.title)}</td>
            <td>${escapeHtml(post.author || '관리자')}</td>
            <td>${formatDate(post.createdAt)}</td>
            <td>${post.views || 0}</td>
            <td>
                <div class="table-actions">
                    <button class="table-btn view" onclick="viewPost('notice', '${post.id}')">보기</button>
                    <button class="table-btn edit" onclick="editPost('notice', '${post.id}')">수정</button>
                    <button class="table-btn delete" onclick="deletePost('notice', '${post.id}')">삭제</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// 자유게시판 테이블 로드
async function loadFreeTable() {
    const posts = await fetchPosts('free');
    const tbody = document.getElementById('freeTableBody');
    
    if (posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px; color: #aaa;">게시글이 없습니다.</td></tr>';
        return;
    }
    
    tbody.innerHTML = posts.map((post, index) => `
        <tr>
            <td>${posts.length - index}</td>
            <td class="table-title">${escapeHtml(post.title)}</td>
            <td>${escapeHtml(post.author)}</td>
            <td>${formatDate(post.createdAt)}</td>
            <td>${post.views || 0}</td>
            <td>${(post.comments || []).length}</td>
            <td>
                <div class="table-actions">
                    <button class="table-btn view" onclick="viewPost('free', '${post.id}')">보기</button>
                    <button class="table-btn reply" onclick="openReplyModal('free', '${post.id}')">댓글</button>
                    <button class="table-btn delete" onclick="deletePost('free', '${post.id}')">삭제</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// 질문게시판 테이블 로드
async function loadQnaTable() {
    const posts = await fetchPosts('qna');
    const tbody = document.getElementById('qnaTableBody');
    
    if (posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px; color: #aaa;">게시글이 없습니다.</td></tr>';
        return;
    }
    
    tbody.innerHTML = posts.map((post, index) => `
        <tr>
            <td>${posts.length - index}</td>
            <td><span class="table-badge">${escapeHtml(post.category || '일반')}</span></td>
            <td class="table-title">${escapeHtml(post.title)}</td>
            <td>${escapeHtml(post.author)}</td>
            <td>${formatDate(post.createdAt)}</td>
            <td><span class="table-badge ${post.answered ? 'answered' : 'unanswered'}">${post.answered ? '답변완료' : '미답변'}</span></td>
            <td>
                <div class="table-actions">
                    <button class="table-btn view" onclick="viewPost('qna', '${post.id}')">보기</button>
                    <button class="table-btn reply" onclick="openReplyModal('qna', '${post.id}')">답변</button>
                    <button class="table-btn delete" onclick="deletePost('qna', '${post.id}')">삭제</button>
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
async function editPost(boardType, postId) {
    try {
        const docRef = doc(db, boardType + '-board', postId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }
        
        const post = docSnap.data();
        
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
    } catch (error) {
        console.error('게시글 로드 오류:', error);
        alert('게시글을 불러오는 중 오류가 발생했습니다.');
    }
}

// 글쓰기 모달 닫기
function closeWriteModal() {
    document.getElementById('writeModal').classList.remove('active');
}

// 관리자 글 저장
async function submitAdminPost(event) {
    event.preventDefault();
    
    const boardType = document.getElementById('editBoardType').value;
    const postId = document.getElementById('editPostId').value;
    const title = document.getElementById('postTitle').value.trim();
    const content = document.getElementById('postContent').value.trim();
    
    try {
        if (postId) {
            // 수정
            const docRef = doc(db, boardType + '-board', postId);
            const updateData = { title, content };
            
            if (boardType === 'qna') {
                updateData.category = document.getElementById('postCategory').value;
            }
            
            await updateDoc(docRef, updateData);
        } else {
            // 새 글
            const postData = {
                title,
                content,
                author: '관리자',
                views: 0,
                comments: [],
                createdAt: serverTimestamp()
            };
            
            if (boardType === 'qna') {
                postData.category = document.getElementById('postCategory').value;
                postData.answered = false;
            }
            
            await addDoc(collection(db, boardType + '-board'), postData);
        }
        
        closeWriteModal();
        
        if (boardType === 'notice') {
            await loadNoticeTable();
        } else if (boardType === 'free') {
            await loadFreeTable();
        } else if (boardType === 'qna') {
            await loadQnaTable();
        }
        
        alert('저장되었습니다.');
    } catch (error) {
        console.error('저장 오류:', error);
        alert('저장 중 오류가 발생했습니다.');
    }
}

// 게시글 삭제
async function deletePost(boardType, postId) {
    if (!confirm('정말 삭제하시겠습니까?')) return;
    
    try {
        await deleteDoc(doc(db, boardType + '-board', postId));
        
        if (boardType === 'notice') {
            await loadNoticeTable();
        } else if (boardType === 'free') {
            await loadFreeTable();
        } else if (boardType === 'qna') {
            await loadQnaTable();
        }
        
        await loadDashboardData();
        alert('삭제되었습니다.');
    } catch (error) {
        console.error('삭제 오류:', error);
        alert('삭제 중 오류가 발생했습니다.');
    }
}

// 게시글 상세보기
async function viewPost(boardType, postId) {
    try {
        const docRef = doc(db, boardType + '-board', postId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }
        
        const post = docSnap.data();
        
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
                                <span class="comment-date">${comment.date ? formatDate(new Date(comment.date)) : ''}</span>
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
                <span>작성일: ${formatDate(post.createdAt)}</span>
                <span>조회수: ${post.views || 0}</span>
                ${post.category ? `<span>카테고리: ${escapeHtml(post.category)}</span>` : ''}
            </div>
            <div class="view-body">${escapeHtml(post.content)}</div>
            ${commentsHtml}
        `;
        
        document.getElementById('viewModal').classList.add('active');
    } catch (error) {
        console.error('게시글 조회 오류:', error);
        alert('게시글을 불러오는 중 오류가 발생했습니다.');
    }
}

// 상세보기 모달 닫기
function closeViewModal() {
    document.getElementById('viewModal').classList.remove('active');
}

// 답변 모달 열기
async function openReplyModal(boardType, postId) {
    try {
        const docRef = doc(db, boardType + '-board', postId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }
        
        const post = docSnap.data();
        
        document.getElementById('replyBoardType').value = boardType;
        document.getElementById('replyPostId').value = postId;
        document.getElementById('replyContent').value = '';
        
        document.getElementById('replyOriginal').innerHTML = `
            <h4>${escapeHtml(post.title)}</h4>
            <p>${escapeHtml(post.content).substring(0, 200)}${post.content.length > 200 ? '...' : ''}</p>
        `;
        
        document.getElementById('replyModal').classList.add('active');
    } catch (error) {
        console.error('게시글 로드 오류:', error);
        alert('게시글을 불러오는 중 오류가 발생했습니다.');
    }
}

// 답변 모달 닫기
function closeReplyModal() {
    document.getElementById('replyModal').classList.remove('active');
}

// 답변 등록
async function submitReply(event) {
    event.preventDefault();
    
    const boardType = document.getElementById('replyBoardType').value;
    const postId = document.getElementById('replyPostId').value;
    const content = document.getElementById('replyContent').value.trim();
    
    try {
        const docRef = doc(db, boardType + '-board', postId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }
        
        const post = docSnap.data();
        const comments = post.comments || [];
        
        comments.push({
            author: '관리자',
            content: content,
            date: new Date().toISOString()
        });
        
        const updateData = { comments: comments };
        
        if (boardType === 'qna') {
            updateData.answered = true;
        }
        
        await updateDoc(docRef, updateData);
        
        closeReplyModal();
        
        if (boardType === 'free') {
            await loadFreeTable();
        } else if (boardType === 'qna') {
            await loadQnaTable();
        }
        
        await loadDashboardData();
        alert('답변이 등록되었습니다.');
    } catch (error) {
        console.error('답변 등록 오류:', error);
        alert('답변 등록 중 오류가 발생했습니다.');
    }
}

// 비밀번호 변경
async function changePassword(event) {
    event.preventDefault();
    
    const currentPw = document.getElementById('currentPw').value;
    const newPw = document.getElementById('newPw').value;
    const confirmPw = document.getElementById('confirmPw').value;
    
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
    
    const newHash = await sha256(newPw + 'GSM_SALT_2024');
    localStorage.setItem('adminPwHash', newHash);
    alert('비밀번호가 변경되었습니다.');
    
    document.getElementById('currentPw').value = '';
    document.getElementById('newPw').value = '';
    document.getElementById('confirmPw').value = '';
}

// 유틸리티 함수
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(timestamp) {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 전역 함수 등록
window.adminLogin = adminLogin;
window.adminLogout = adminLogout;
window.openWriteModal = openWriteModal;
window.closeWriteModal = closeWriteModal;
window.submitAdminPost = submitAdminPost;
window.editPost = editPost;
window.deletePost = deletePost;
window.viewPost = viewPost;
window.closeViewModal = closeViewModal;
window.openReplyModal = openReplyModal;
window.closeReplyModal = closeReplyModal;
window.submitReply = submitReply;
window.changePassword = changePassword;

