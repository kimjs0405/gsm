// 게시판 JavaScript - localStorage 기반
// GitHub Pages 정적 호스팅용

let currentBoardType = 'free';
let currentPostId = null;
let currentPage = 1;
const postsPerPage = 10;

// 초기 샘플 데이터
const sampleData = {
    free: [
        {
            id: 1,
            title: '음향 장비 추천 부탁드립니다',
            content: '소규모 교회에서 사용할 음향 장비를 찾고 있습니다.\n예산은 500만원 정도이고, 30평 규모의 공간입니다.\n마이크 2개, 스피커, 믹서 등 기본 구성을 갖추고 싶은데요.\n추천해주시면 감사하겠습니다.',
            author: '김철수',
            password: '1234',
            date: '2024-12-20',
            views: 45,
            comments: [
                {
                    id: 1,
                    author: '음향전문가',
                    password: '1234',
                    content: 'Yamaha MG10XU 믹서와 JBL EON715 스피커 조합 추천드립니다.',
                    date: '2024-12-21'
                }
            ]
        },
        {
            id: 2,
            title: '개성미디어시스템 시공 후기입니다',
            content: '저희 교회 음향 시스템 시공을 개성미디어시스템에서 진행했는데요.\n정말 만족스럽습니다! 상담부터 시공, A/S까지 꼼꼼하게 진행해주셨어요.\n특히 음향 테스트 할 때 세심하게 조정해주신 부분이 인상적이었습니다.\n강력 추천드립니다!',
            author: '행복한교회',
            password: '1234',
            date: '2024-12-18',
            views: 128,
            comments: []
        },
        {
            id: 3,
            title: '믹서 사용법 질문이요',
            content: '믹서 초보인데요, EQ 조절이 어려워요.\n보컬 마이크 EQ는 어떻게 설정하는게 좋을까요?',
            author: '초보음향인',
            password: '1234',
            date: '2024-12-15',
            views: 67,
            comments: []
        }
    ],
    qna: [
        {
            id: 1,
            title: '스피커 하울링 해결 방법 문의',
            content: '마이크 볼륨을 올리면 하울링이 심하게 발생합니다.\n스피커 위치는 무대 양쪽에 설치되어 있고, 마이크는 SM58을 사용합니다.\n어떻게 해결할 수 있을까요?',
            author: '하울링고민',
            password: '1234',
            category: '음향',
            date: '2024-12-22',
            views: 89,
            comments: [
                {
                    id: 1,
                    author: 'GSM 엔지니어',
                    password: 'admin',
                    content: '하울링은 마이크와 스피커 사이의 피드백으로 발생합니다.\n1. 스피커 각도를 마이크 방향에서 벗어나도록 조정\n2. 그래픽 이퀄라이저로 피드백 주파수 컷\n3. 마이크와 스피커 거리 확보\n이 방법들을 시도해보세요!',
                    date: '2024-12-22'
                }
            ]
        },
        {
            id: 2,
            title: 'LED 전광판 해상도 문의드립니다',
            content: '실내 행사장에 LED 전광판 설치를 고려하고 있습니다.\n가로 5m, 세로 3m 규모인데 어느 정도 해상도가 적당할까요?\n주로 프레젠테이션과 영상 송출 용도입니다.',
            author: '이벤트기획',
            password: '1234',
            category: '영상',
            date: '2024-12-20',
            views: 54,
            comments: []
        },
        {
            id: 3,
            title: '조명 DMX 컨트롤러 연결 방법',
            content: 'DMX512 조명 컨트롤러를 처음 사용하는데,\n무빙 라이트 4대를 연결하려고 합니다.\n채널 설정은 어떻게 해야 하나요?',
            author: '조명초보',
            password: '1234',
            category: '조명',
            date: '2024-12-19',
            views: 42,
            comments: []
        }
    ],
    notice: [
        {
            id: 1,
            title: '2024년 연말 휴무 안내',
            content: '안녕하세요, 개성미디어시스템입니다.\n\n2024년 연말 휴무 일정을 안내드립니다.\n\n■ 휴무 기간: 2024.12.30(월) ~ 2025.01.01(수)\n■ 업무 재개: 2025.01.02(목)\n\n휴무 기간 중 긴급 문의는 이메일로 남겨주시면\n업무 재개 후 순차적으로 연락드리겠습니다.\n\n감사합니다.',
            author: '관리자',
            password: 'admin',
            date: '2024-12-23',
            views: 234,
            comments: []
        },
        {
            id: 2,
            title: '홈페이지 리뉴얼 오픈 안내',
            content: '개성미디어시스템 홈페이지가 새롭게 리뉴얼되었습니다.\n\n더 나은 서비스 제공을 위해 지속적으로 노력하겠습니다.\n많은 관심 부탁드립니다.\n\n감사합니다.',
            author: '관리자',
            password: 'admin',
            date: '2024-12-15',
            views: 567,
            comments: []
        },
        {
            id: 3,
            title: '신규 음향 장비 입고 안내',
            content: 'JBL PRX900 시리즈, Yamaha TF 시리즈 믹서 등\n신규 장비가 입고되었습니다.\n\n관심 있으신 분들은 언제든 문의 주세요!',
            author: '관리자',
            password: 'admin',
            date: '2024-12-10',
            views: 189,
            comments: []
        }
    ]
};

// 게시판 초기화
function initBoard(boardType) {
    currentBoardType = boardType;
    currentPage = 1;
    
    // localStorage에서 데이터 로드, 없으면 샘플 데이터 사용
    if (!localStorage.getItem('board_' + boardType)) {
        localStorage.setItem('board_' + boardType, JSON.stringify(sampleData[boardType]));
    }
    
    renderPosts();
}

// 게시글 데이터 가져오기
function getPosts() {
    const data = localStorage.getItem('board_' + currentBoardType);
    return data ? JSON.parse(data) : [];
}

// 게시글 데이터 저장
function savePosts(posts) {
    localStorage.setItem('board_' + currentBoardType, JSON.stringify(posts));
}

// 게시글 목록 렌더링
function renderPosts(searchKeyword = '') {
    const boardList = document.getElementById('boardList');
    let posts = getPosts();
    
    // 검색 필터링
    if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase();
        posts = posts.filter(post => 
            post.title.toLowerCase().includes(keyword) || 
            post.content.toLowerCase().includes(keyword) ||
            post.author.toLowerCase().includes(keyword)
        );
    }
    
    // 최신순 정렬
    posts.sort((a, b) => b.id - a.id);
    
    // 페이지네이션 계산
    const totalPosts = posts.length;
    const totalPages = Math.ceil(totalPosts / postsPerPage);
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    const currentPosts = posts.slice(startIndex, endIndex);
    
    if (currentPosts.length === 0) {
        boardList.innerHTML = '<div class="board-empty">등록된 게시글이 없습니다.</div>';
        renderPagination(0);
        return;
    }
    
    let html = '';
    currentPosts.forEach((post, index) => {
        const isNotice = currentBoardType === 'notice';
        const commentCount = post.comments ? post.comments.length : 0;
        const hasAnswer = currentBoardType === 'qna' && commentCount > 0;
        
        html += `
            <div class="board-item ${isNotice ? 'notice' : ''}" onclick="viewPost(${post.id})">
                <div class="board-num">
                    ${isNotice ? '<span class="board-notice-badge">공지</span>' : totalPosts - startIndex - index}
                </div>
                ${currentBoardType === 'qna' ? `
                    <div class="board-category">
                        <span class="category-badge">${post.category || '일반'}</span>
                    </div>
                ` : ''}
                <div class="board-title-wrap">
                    <span class="board-title">
                        ${post.title}
                        ${commentCount > 0 ? `<span class="board-comment-count">[${commentCount}]</span>` : ''}
                        ${hasAnswer ? '<span class="board-answered">답변완료</span>' : ''}
                    </span>
                </div>
                <div class="board-author">${post.author}</div>
                <div class="board-date">${post.date}</div>
                <div class="board-views">${post.views}</div>
            </div>
        `;
    });
    
    boardList.innerHTML = html;
    renderPagination(totalPages);
}

// 페이지네이션 렌더링
function renderPagination(totalPages) {
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // 이전 버튼
    html += `<button class="page-btn ${currentPage === 1 ? 'disabled' : ''}" 
             onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
             &#10094;
             </button>`;
    
    // 페이지 번호
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, startPage + 4);
    
    for (let i = startPage; i <= endPage; i++) {
        html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" 
                 onclick="changePage(${i})">${i}</button>`;
    }
    
    // 다음 버튼
    html += `<button class="page-btn ${currentPage === totalPages ? 'disabled' : ''}" 
             onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
             &#10095;
             </button>`;
    
    pagination.innerHTML = html;
}

// 페이지 변경
function changePage(page) {
    const posts = getPosts();
    const totalPages = Math.ceil(posts.length / postsPerPage);
    
    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    renderPosts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 검색
function searchPosts() {
    const searchInput = document.getElementById('searchInput');
    const keyword = searchInput.value.trim();
    currentPage = 1;
    renderPosts(keyword);
}

// 글쓰기 모달 열기
function openWriteModal() {
    const modal = document.getElementById('writeModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// 글쓰기 모달 닫기
function closeWriteModal() {
    const modal = document.getElementById('writeModal');
    const form = document.getElementById('writeForm');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    if (form) {
        form.reset();
    }
}

// 글 등록
function submitPost(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    const posts = getPosts();
    const newId = posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1;
    
    const newPost = {
        id: newId,
        title: formData.get('title'),
        content: formData.get('content'),
        author: formData.get('author'),
        password: formData.get('password'),
        category: formData.get('category') || '',
        date: new Date().toISOString().split('T')[0],
        views: 0,
        comments: []
    };
    
    posts.push(newPost);
    savePosts(posts);
    
    closeWriteModal();
    currentPage = 1;
    renderPosts();
    
    alert('글이 등록되었습니다.');
}

// 글 상세보기
function viewPost(postId) {
    currentPostId = postId;
    
    const posts = getPosts();
    const post = posts.find(p => p.id === postId);
    
    if (!post) {
        alert('존재하지 않는 게시글입니다.');
        return;
    }
    
    // 조회수 증가
    post.views++;
    savePosts(posts);
    
    // 모달 내용 채우기
    const viewTitle = document.getElementById('viewTitle');
    const viewAuthor = document.getElementById('viewAuthor');
    const viewDate = document.getElementById('viewDate');
    const viewViews = document.getElementById('viewViews');
    const viewContent = document.getElementById('viewContent');
    const viewCategory = document.getElementById('viewCategory');
    const viewActions = document.getElementById('viewActions');
    const commentCount = document.getElementById('commentCount');
    
    if (viewTitle) viewTitle.textContent = post.title;
    if (viewAuthor) viewAuthor.textContent = '작성자: ' + post.author;
    if (viewDate) viewDate.textContent = '날짜: ' + post.date;
    if (viewViews) viewViews.textContent = '조회: ' + post.views;
    if (viewContent) viewContent.textContent = post.content;
    if (viewCategory) viewCategory.textContent = post.category || '일반';
    if (commentCount) commentCount.textContent = post.comments ? post.comments.length : 0;
    
    // 공지사항은 수정/삭제 버튼 숨김
    if (viewActions) {
        viewActions.style.display = currentBoardType === 'notice' ? 'none' : 'flex';
    }
    
    // 댓글 렌더링
    renderComments(post);
    
    // 모달 열기
    const modal = document.getElementById('viewModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    // 목록 새로고침 (조회수 반영)
    renderPosts();
}

// 상세보기 모달 닫기
function closeViewModal() {
    const modal = document.getElementById('viewModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    currentPostId = null;
}

// 댓글 렌더링
function renderComments(post) {
    const commentList = document.getElementById('commentList');
    if (!commentList) return;
    
    const comments = post.comments || [];
    
    if (comments.length === 0) {
        commentList.innerHTML = '<p style="color: #888; font-size: 14px;">아직 댓글이 없습니다.</p>';
        return;
    }
    
    let html = '';
    comments.forEach(comment => {
        html += `
            <div class="comment-item">
                <div class="comment-header">
                    <span class="comment-author">${comment.author}</span>
                    <div>
                        <span class="comment-date">${comment.date}</span>
                        <button class="comment-delete-btn" onclick="deleteComment(${comment.id})">삭제</button>
                    </div>
                </div>
                <div class="comment-content">${comment.content}</div>
            </div>
        `;
    });
    
    commentList.innerHTML = html;
}

// 댓글 등록
function submitComment(event) {
    event.preventDefault();
    
    if (!currentPostId) return;
    
    const form = event.target;
    const formData = new FormData(form);
    
    const posts = getPosts();
    const post = posts.find(p => p.id === currentPostId);
    
    if (!post) return;
    
    if (!post.comments) post.comments = [];
    
    const newCommentId = post.comments.length > 0 ? 
        Math.max(...post.comments.map(c => c.id)) + 1 : 1;
    
    const newComment = {
        id: newCommentId,
        author: formData.get('commentAuthor'),
        password: formData.get('commentPassword'),
        content: formData.get('commentContent'),
        date: new Date().toISOString().split('T')[0]
    };
    
    post.comments.push(newComment);
    savePosts(posts);
    
    form.reset();
    renderComments(post);
    
    // 댓글 수 업데이트
    const commentCount = document.getElementById('commentCount');
    if (commentCount) {
        commentCount.textContent = post.comments.length;
    }
    
    // 목록 새로고침
    renderPosts();
    
    alert('댓글이 등록되었습니다.');
}

// 댓글 삭제
function deleteComment(commentId) {
    const password = prompt('댓글 비밀번호를 입력하세요:');
    if (!password) return;
    
    const posts = getPosts();
    const post = posts.find(p => p.id === currentPostId);
    
    if (!post || !post.comments) return;
    
    const comment = post.comments.find(c => c.id === commentId);
    if (!comment) return;
    
    if (comment.password !== password) {
        alert('비밀번호가 일치하지 않습니다.');
        return;
    }
    
    post.comments = post.comments.filter(c => c.id !== commentId);
    savePosts(posts);
    
    renderComments(post);
    
    // 댓글 수 업데이트
    const commentCount = document.getElementById('commentCount');
    if (commentCount) {
        commentCount.textContent = post.comments.length;
    }
    
    // 목록 새로고침
    renderPosts();
    
    alert('댓글이 삭제되었습니다.');
}

// 글 수정
function editPost() {
    const password = prompt('글 비밀번호를 입력하세요:');
    if (!password) return;
    
    const posts = getPosts();
    const post = posts.find(p => p.id === currentPostId);
    
    if (!post) return;
    
    if (post.password !== password) {
        alert('비밀번호가 일치하지 않습니다.');
        return;
    }
    
    // 수정 폼 생성
    const newTitle = prompt('제목:', post.title);
    if (newTitle === null) return;
    
    const newContent = prompt('내용:', post.content);
    if (newContent === null) return;
    
    post.title = newTitle || post.title;
    post.content = newContent || post.content;
    
    savePosts(posts);
    
    // 모달 내용 업데이트
    document.getElementById('viewTitle').textContent = post.title;
    document.getElementById('viewContent').textContent = post.content;
    
    renderPosts();
    
    alert('글이 수정되었습니다.');
}

// 글 삭제
function deletePost() {
    const password = prompt('글 비밀번호를 입력하세요:');
    if (!password) return;
    
    const posts = getPosts();
    const post = posts.find(p => p.id === currentPostId);
    
    if (!post) return;
    
    if (post.password !== password) {
        alert('비밀번호가 일치하지 않습니다.');
        return;
    }
    
    if (!confirm('정말 삭제하시겠습니까?')) return;
    
    const filteredPosts = posts.filter(p => p.id !== currentPostId);
    savePosts(filteredPosts);
    
    closeViewModal();
    renderPosts();
    
    alert('글이 삭제되었습니다.');
}

// 엔터키 검색
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchPosts();
            }
        });
    }
});

// 모달 외부 클릭 시 닫기
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// ESC 키로 모달 닫기
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('.modal-overlay.active');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

