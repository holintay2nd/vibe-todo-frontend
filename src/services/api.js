// 환경변수에서 API URL 가져오기 (개발: localhost, 프로덕션: 배포된 서버)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://vibecoding-todo-backend-c1597ec2e3d2.herokuapp.com/api/todos';

// API 응답 처리 헬퍼 함수
const handleResponse = async (response) => {
  try {
    const data = await response.json();
    if (!response.ok) {
      // 백엔드에서 보낸 오류 메시지가 있으면 사용
      if (data.message) {
        throw new Error(data.message);
      }
      // HTTP 상태 코드에 따른 기본 메시지
      switch (response.status) {
        case 500:
          throw new Error('서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        case 404:
          throw new Error('요청한 리소스를 찾을 수 없습니다.');
        case 400:
          throw new Error('잘못된 요청입니다.');
        default:
          throw new Error('API 요청 중 오류가 발생했습니다.');
      }
    }
    return data;
  } catch (error) {
    // JSON 파싱 오류인 경우
    if (error instanceof SyntaxError) {
      throw new Error('서버 응답을 처리할 수 없습니다.');
    }
    throw error;
  }
};

// fetch 요청에 타임아웃 추가하는 헬퍼 함수
const fetchWithTimeout = async (url, options = {}, timeout = 10000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('요청 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.');
    }
    throw error;
  }
};

// 모든 할일 조회 (필터링, 정렬, 페이지네이션 포함)
export const getTodos = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });

  const url = queryParams.toString() 
    ? `${API_BASE_URL}?${queryParams.toString()}`
    : API_BASE_URL;

  const response = await fetchWithTimeout(url);
  return handleResponse(response);
};

// 특정 할일 조회
export const getTodo = async (id) => {
  const response = await fetchWithTimeout(`${API_BASE_URL}/${id}`);
  return handleResponse(response);
};

// 새 할일 생성
export const createTodo = async (todoData) => {
  const response = await fetchWithTimeout(API_BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(todoData),
  });
  return handleResponse(response);
};

// 할일 수정
export const updateTodo = async (id, todoData) => {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(todoData),
  });
  return handleResponse(response);
};

// 할일 완료/미완료 토글
export const toggleTodo = async (id) => {
  const response = await fetch(`${API_BASE_URL}/${id}/toggle`, {
    method: 'PATCH',
  });
  return handleResponse(response);
};

// 할일 삭제
export const deleteTodo = async (id) => {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
};

// 완료된 할일 조회
export const getCompletedTodos = async () => {
  const response = await fetch(`${API_BASE_URL}/filter/completed`);
  return handleResponse(response);
};

// 미완료 할일 조회
export const getIncompleteTodos = async () => {
  const response = await fetch(`${API_BASE_URL}/filter/incomplete`);
  return handleResponse(response);
};

// 우선순위별 할일 조회
export const getTodosByPriority = async (priority) => {
  const response = await fetch(`${API_BASE_URL}/priority/${priority}`);
  return handleResponse(response);
};

// 카테고리별 할일 조회
export const getTodosByCategory = async (category) => {
  const response = await fetch(`${API_BASE_URL}/category/${category}`);
  return handleResponse(response);
};

// 마감 임박 할일 조회
export const getDueSoonTodos = async () => {
  const response = await fetch(`${API_BASE_URL}/filter/due-soon`);
  return handleResponse(response);
};

// 마감 지연 할일 조회
export const getOverdueTodos = async () => {
  const response = await fetch(`${API_BASE_URL}/filter/overdue`);
  return handleResponse(response);
};

// 텍스트 검색
export const searchTodos = async (query) => {
  const response = await fetch(`${API_BASE_URL}/search/${encodeURIComponent(query)}`);
  return handleResponse(response);
};

// 통계 정보 조회
export const getTodoStats = async () => {
  const response = await fetchWithTimeout(`${API_BASE_URL}/stats/overview`);
  return handleResponse(response);
};
