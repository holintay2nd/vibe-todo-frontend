import React, { useState, useEffect } from 'react';
import { getTodos } from '../services/api';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import TodoStats from './TodoStats';

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [editingTodo, setEditingTodo] = useState(null);
  const [filters, setFilters] = useState({
    sort: 'createdAt',
    order: 'desc',
    page: 1,
    limit: 20
  });
  const [pagination, setPagination] = useState(null);
  const [error, setError] = useState(null);

  // 할일 목록 로드
  const loadTodos = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await getTodos(filters);
      setPagination(response.pagination);
      
      setTodos(response.data);
    } catch (error) {
      console.error('할일 목록 로드 오류:', error);
      
      // 백엔드 서버 연결 문제인 경우
      if (error.message.includes('Load failed') || error.message.includes('fetch')) {
        setError('백엔드 서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.');
      } else if (error.message.includes('timeout')) {
        setError('서버 응답이 지연되고 있습니다. 잠시 후 다시 시도해주세요.');
      } else {
        setError('할일 목록을 불러오는 중 오류가 발생했습니다.');
      }
      setTodos([]);
    } finally {
      setIsLoading(false);
    }
  };

  // 통계 로드
  const loadStats = async () => {
    try {
      setIsStatsLoading(true);
      const { getTodoStats } = await import('../services/api');
      const response = await getTodoStats();
      setStats(response.data);
    } catch (error) {
      console.error('통계 로드 오류:', error);
      // 통계 로드 실패는 사용자에게 별도로 알리지 않음 (선택적 기능)
    } finally {
      setIsStatsLoading(false);
    }
  };

  // 초기 로드
  useEffect(() => {
    loadTodos();
    loadStats();
  }, [filters]);

  // 할일 업데이트 핸들러
  const handleTodoUpdate = (updatedTodo) => {
    setTodos(prevTodos => 
      prevTodos.map(todo => 
        todo._id === updatedTodo._id ? updatedTodo : todo
      )
    );
    setEditingTodo(null);
    loadStats(); // 통계 업데이트
  };

  // 할일 삭제 핸들러
  const handleTodoDelete = (deletedId) => {
    setTodos(prevTodos => 
      prevTodos.filter(todo => todo._id !== deletedId)
    );
    loadStats(); // 통계 업데이트
  };

  // 새 할일 추가 핸들러
  const handleTodoAdd = (newTodo) => {
    setTodos(prevTodos => [newTodo, ...prevTodos]);
    loadStats(); // 통계 업데이트
  };


  // 페이지 변경 핸들러
  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  // 새로고침 핸들러
  const handleRefresh = () => {
    loadTodos();
    loadStats();
  };

  return (
    <div className="app-container">
      <div className="main-container">
        {/* 헤더 */}
        <div className="header">
          <h1>할일 관리</h1>
          <div className="header-buttons">
            <button
              onClick={handleRefresh}
              className="btn btn-secondary"
              title="새로고침"
            >
              새로고침
            </button>
          </div>
        </div>

        {/* 할일 입력 폼 */}
        <div className="card">
          <TodoForm onSave={handleTodoAdd} />
        </div>

      {/* 통계 */}
      <TodoStats stats={stats} isLoading={isStatsLoading} />



      {/* 할일 수정 폼 */}
      {editingTodo && (
        <div className="mb-6">
          <TodoForm
            todo={editingTodo}
            isEditing={true}
            onSave={handleTodoUpdate}
            onCancel={() => setEditingTodo(null)}
          />
        </div>
      )}

      {/* 에러 메시지 */}
      {error && (
        <div className="error-message">
          <div className="error-content">
            <strong>⚠️ 서버 연결 오류</strong>
            <p>{error}</p>
            <button 
              onClick={handleRefresh}
              className="btn btn-primary"
            >
              다시 시도
            </button>
          </div>
        </div>
      )}

      {/* 할일 목록 */}
      <div className="todo-list-container">
        <h3 className="todo-list-section">할일 목록</h3>
        <div>
          {isLoading ? (
            <div className="loading">
              <div className="loading-spinner"></div>
            </div>
          ) : todos.length === 0 ? (
            <div className="empty-state">
              <h3>할일이 없습니다</h3>
              <p>
                새로운 할일을 추가해보세요.
              </p>
            </div>
          ) : (
            todos.map(todo => (
              <TodoItem
                key={todo._id}
                todo={todo}
                onUpdate={handleTodoUpdate}
                onDelete={handleTodoDelete}
              />
            ))
          )}
        </div>
      </div>

      {/* 페이지네이션 */}
      {pagination && pagination.totalPages > 1 && (
        <div className="pagination">
          <nav className="pagination-nav">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="pagination-btn"
            >
              이전
            </button>
            
            {[...Array(pagination.totalPages)].map((_, index) => {
              const page = index + 1;
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`pagination-btn ${
                    page === pagination.currentPage ? 'active' : ''
                  }`}
                >
                  {page}
                </button>
              );
            })}
            
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="pagination-btn"
            >
              다음
            </button>
          </nav>
        </div>
      )}

      {/* 페이지 정보 */}
      {pagination && (
        <div className="pagination-info">
          총 {pagination.totalItems}개 중 {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1}-{Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}개 표시
        </div>
      )}
      </div>
    </div>
  );
};

export default TodoList;
