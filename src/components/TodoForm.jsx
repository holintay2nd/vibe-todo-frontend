import React, { useState } from 'react';
import { createTodo } from '../services/api';

const TodoForm = ({ onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('할일 제목을 입력해주세요.');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = {
        title: formData.title.trim(),
        description: formData.description.trim()
      };

      const response = await createTodo(submitData);
      onSave(response.data);
      
      // 폼 초기화
      setFormData({
        title: '',
        description: ''
      });
    } catch (error) {
      console.error('할일 저장 오류:', error);
      alert(error.message || '할일을 저장하는 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="filters-section">
        새 할일 추가
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="filter-group">
          <label htmlFor="title">
            제목 <span style={{color: 'red'}}>*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="할일 제목을 입력하세요"
            required
          />
        </div>

        <div className="filter-group">
          <label htmlFor="description">
            설명
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="할일에 대한 자세한 설명을 입력하세요 (선택사항)"
            rows="3"
          />
        </div>


        <div className="header-buttons">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{opacity: isSubmitting ? 0.5 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer'}}
          >
            {isSubmitting ? '저장 중...' : '추가하기'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TodoForm;
