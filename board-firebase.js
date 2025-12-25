// Firebase 게시판 JavaScript
import { db, collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, limit, where, increment, serverTimestamp } from './firebase-config.js';

// 게시판 상태
let currentBoard = 'free';
let currentPage = 1;
let postsPerPage = 10;
let currentPostId = null;
let allPosts = [];

// 게시판 초기화
async function initBoard(boardType) {
    currentBoard = boardType;
    currentPage = 1;
    await loadPosts();
}

// 게시글 로드
async function loadPosts() {
    try {
        const boardCollection = collection(db, currentBoard + '-board');
        const q = query(boardCollection, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        
        allPosts = [];
        snapshot.forEach(doc => {
            allPosts.push({ id: doc.id, ...doc.data() });
        });
        
        renderPosts();
        renderPagination();
    } catch (error) {
        console.error('게시글 로드 오류:', error);
        document.getElementById('boardList').innerHTML = '<p style="text-align: center; padding: 50px; color: #888;">게시글을 불러오는 중 오류가 발생했습니다.</p>';
    }
}

// 게시글 렌더링
function renderPosts() {
    const boardList = document.getElementById('boardList');
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    const pagePosts = allPosts.slice(startIndex, endIndex);
    
    if (pagePosts.length === 0) {
        boardList.innerHTML = '<p style="text-align: center; padding: 50px; color: #888;">등록된 게시글이 없습니다.</p>';
        return;
    }
    
    let html = `
        <div class="board-table-header">
            <span class="col-num">번호</span>
            <span class="col-title">제목</span>
            <span class="col-author">작성자</span>
            <span class="col-date">작성일</span>
            <span class="col-views">조회</span>
        </div>
    `;
    
    pagePosts.forEach((post, index) => {
        const postNum = allPosts.length - startIndex - index;
        const date = post.createdAt ? formatDate(post.createdAt.toDate ? post.createdAt.toDate() : new Date(post.createdAt)) : '';
        const commentCount = post.comments ? post.comments.length : 0;
        
        html += `
            <div class="board-item" onclick="viewPost('${post.id}')">
                <span class="board-num">${postNum}</span>
                <span class="board-title">
                    ${currentBoard === 'qna' && post.category ? `<span class="category-badge">${escapeHtml(post.category)}</span>` : ''}
                    ${escapeHtml(post.title)}
                    ${commentCount > 0 ? `<span class="board-comment-count">[${commentCount}]</span>` : ''}
                    ${currentBoard === 'qna' && post.answered ? '<span class="board-answered">답변완료</span>' : ''}
                </span>
                <span class="board-author">${escapeHtml(post.author)}</span>
                <span class="board-date">${date}</span>
                <span class="board-views">${post.views || 0}</span>
            </div>
        `;
    });
    
    boardList.innerHTML = html;
}

// 페이지네이션 렌더링
function renderPagination() {
    const pagination = document.getElementById('pagination');
    const totalPages = Math.ceil(allPosts.length / postsPerPage);
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    
    if (currentPage > 1) {
        html += `<button class="page-btn" onclick="goToPage(${currentPage - 1})">이전</button>`;
    }
    
    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }
    
    if (currentPage < totalPages) {
        html += `<button class="page-btn" onclick="goToPage(${currentPage + 1})">다음</button>`;
    }
    
    pagination.innerHTML = html;
}

// 페이지 이동
function goToPage(page) {
    currentPage = page;
    renderPosts();
    renderPagination();
    window.scrollTo(0, 0);
}

// 글쓰기 모달 열기
function openWriteModal() {
    document.getElementById('writeModal').classList.add('active');
    document.getElementById('writeForm').reset();
}

// 글쓰기 모달 닫기
function closeWriteModal() {
    document.getElementById('writeModal').classList.remove('active');
}

// 글 등록
async function submitPost(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    const postData = {
        author: formData.get('author'),
        password: formData.get('password'),
        title: formData.get('title'),
        content: formData.get('content'),
        views: 0,
        comments: [],
        createdAt: serverTimestamp()
    };
    
    if (currentBoard === 'qna') {
        postData.category = formData.get('category') || '일반';
        postData.answered = false;
    }
    
    try {
        await addDoc(collection(db, currentBoard + '-board'), postData);
        closeWriteModal();
        await loadPosts();
        alert('게시글이 등록되었습니다.');
    } catch (error) {
        console.error('게시글 등록 오류:', error);
        alert('게시글 등록 중 오류가 발생했습니다.');
    }
}

// 게시글 상세 보기
async function viewPost(postId) {
    try {
        const docRef = doc(db, currentBoard + '-board', postId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }
        
        const post = { id: docSnap.id, ...docSnap.data() };
        currentPostId = postId;
        
        // 조회수 증가
        await updateDoc(docRef, { views: increment(1) });
        
        // 모달에 내용 표시
        document.getElementById('viewTitle').textContent = post.title;
        document.getElementById('viewAuthor').textContent = '작성자: ' + post.author;
        document.getElementById('viewDate').textContent = '작성일: ' + (post.createdAt ? formatDate(post.createdAt.toDate ? post.createdAt.toDate() : new Date(post.createdAt)) : '');
        document.getElementById('viewViews').textContent = '조회수: ' + ((post.views || 0) + 1);
        document.getElementById('viewContent').innerHTML = escapeHtml(post.content).replace(/\n/g, '<br>');
        
        if (currentBoard === 'qna' && document.getElementById('viewCategory')) {
            document.getElementById('viewCategory').textContent = post.category || '일반';
        }
        
        // 댓글 렌더링
        renderComments(post.comments || []);
        
        document.getElementById('viewModal').classList.add('active');
    } catch (error) {
        console.error('게시글 조회 오류:', error);
        alert('게시글을 불러오는 중 오류가 발생했습니다.');
    }
}

// 댓글 렌더링
function renderComments(comments) {
    const commentList = document.getElementById('commentList');
    const commentCount = document.getElementById('commentCount');
    
    if (commentCount) {
        commentCount.textContent = comments.length;
    }
    
    if (!commentList) return;
    
    if (comments.length === 0) {
        commentList.innerHTML = '<p class="no-comments">등록된 댓글이 없습니다.</p>';
        return;
    }
    
    commentList.innerHTML = comments.map((comment, index) => `
        <div class="comment-item ${comment.author === '관리자' ? 'admin-comment' : ''}">
            <div class="comment-header">
                <span class="comment-author">${escapeHtml(comment.author)}${comment.author === '관리자' ? ' <span class="admin-badge">관리자</span>' : ''}</span>
                <span class="comment-date">${comment.date ? formatDate(new Date(comment.date)) : ''}</span>
            </div>
            <div class="comment-content">${escapeHtml(comment.content).replace(/\n/g, '<br>')}</div>
        </div>
    `).join('');
}

// 댓글 등록
async function submitComment(event) {
    event.preventDefault();
    
    if (!currentPostId) return;
    
    const form = event.target;
    const formData = new FormData(form);
    
    const comment = {
        author: formData.get('commentAuthor'),
        password: formData.get('commentPassword'),
        content: formData.get('commentContent'),
        date: new Date().toISOString()
    };
    
    try {
        const docRef = doc(db, currentBoard + '-board', currentPostId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }
        
        const post = docSnap.data();
        const comments = post.comments || [];
        comments.push(comment);
        
        const updateData = { comments: comments };
        
        // 질문게시판이고 관리자 댓글이면 답변완료 처리
        if (currentBoard === 'qna') {
            updateData.answered = true;
        }
        
        await updateDoc(docRef, updateData);
        
        form.reset();
        renderComments(comments);
        alert('댓글이 등록되었습니다.');
    } catch (error) {
        console.error('댓글 등록 오류:', error);
        alert('댓글 등록 중 오류가 발생했습니다.');
    }
}

// 상세보기 모달 닫기
function closeViewModal() {
    document.getElementById('viewModal').classList.remove('active');
    currentPostId = null;
    loadPosts(); // 조회수 반영을 위해 새로고침
}

// 게시글 수정
async function editPost() {
    const password = prompt('비밀번호를 입력하세요:');
    if (!password) return;
    
    try {
        const docRef = doc(db, currentBoard + '-board', currentPostId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }
        
        const post = docSnap.data();
        
        if (post.password !== password) {
            alert('비밀번호가 일치하지 않습니다.');
            return;
        }
        
        const newTitle = prompt('제목:', post.title);
        if (!newTitle) return;
        
        const newContent = prompt('내용:', post.content);
        if (!newContent) return;
        
        await updateDoc(docRef, {
            title: newTitle,
            content: newContent
        });
        
        alert('수정되었습니다.');
        closeViewModal();
        await loadPosts();
    } catch (error) {
        console.error('게시글 수정 오류:', error);
        alert('수정 중 오류가 발생했습니다.');
    }
}

// 게시글 삭제
async function deletePost() {
    const password = prompt('비밀번호를 입력하세요:');
    if (!password) return;
    
    try {
        const docRef = doc(db, currentBoard + '-board', currentPostId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            alert('게시글을 찾을 수 없습니다.');
            return;
        }
        
        const post = docSnap.data();
        
        if (post.password !== password) {
            alert('비밀번호가 일치하지 않습니다.');
            return;
        }
        
        if (!confirm('정말 삭제하시겠습니까?')) return;
        
        await deleteDoc(docRef);
        
        alert('삭제되었습니다.');
        closeViewModal();
        await loadPosts();
    } catch (error) {
        console.error('게시글 삭제 오류:', error);
        alert('삭제 중 오류가 발생했습니다.');
    }
}

// 검색
async function searchPosts() {
    const searchInput = document.getElementById('searchInput');
    const keyword = searchInput.value.trim().toLowerCase();
    
    if (!keyword) {
        await loadPosts();
        return;
    }
    
    // 클라이언트 사이드 검색
    const filtered = allPosts.filter(post => 
        post.title.toLowerCase().includes(keyword) || 
        post.content.toLowerCase().includes(keyword) ||
        post.author.toLowerCase().includes(keyword)
    );
    
    allPosts = filtered;
    currentPage = 1;
    renderPosts();
    renderPagination();
}

// 유틸리티 함수
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 전역 함수로 등록
window.initBoard = initBoard;
window.loadPosts = loadPosts;
window.goToPage = goToPage;
window.openWriteModal = openWriteModal;
window.closeWriteModal = closeWriteModal;
window.submitPost = submitPost;
window.viewPost = viewPost;
window.closeViewModal = closeViewModal;
window.editPost = editPost;
window.deletePost = deletePost;
window.submitComment = submitComment;
window.searchPosts = searchPosts;

