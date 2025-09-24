import React, { useState } from 'react';
import { deleteTodo, toggleTodo } from '../services/api';

const TodoItem = ({ todo, onUpdate, onDelete }) => {

  const handleToggle = async () => {
    try {
      const response = await toggleTodo(todo._id);
      onUpdate(response.data);
    } catch (error) {
      console.error('할일 상태 변경 오류:', error);
      alert('할일 상태를 변경하는 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('정말로 이 할일을 삭제하시겠습니까?')) {
      try {
        await deleteTodo(todo._id);
        onDelete(todo._id);
      } catch (error) {
        console.error('할일 삭제 오류:', error);
        alert('할일을 삭제하는 중 오류가 발생했습니다.');
      }
    }
  };




  return (
    <div className={`todo-item ${
      todo.completed ? 'completed' : ''
    }`}>
      <div className="todo-content">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          className="todo-checkbox"
        />
        
        <div className="todo-details">
          <h3 className={`todo-title ${
            todo.completed ? 'completed' : ''
          }`}>
            {todo.title}
          </h3>
          
          {todo.description && (
            <p className="todo-description">
              {todo.description}
            </p>
          )}
        </div>
        
        <div className="todo-actions">
          <button
            onClick={handleDelete}
            className="btn btn-danger"
            title="삭제"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
};

export default TodoItem;
