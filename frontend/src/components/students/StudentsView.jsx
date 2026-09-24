import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  UserPlus,
  BookOpen,
  Filter,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  SlidersHorizontal
} from 'lucide-react';
import EmptyState from '../common/EmptyState';

export default function StudentsView({ students = [], onOpenRegisterStudent }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [sortField, setSortField] = useState('id');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' | 'desc'
  const [isCompact, setIsCompact] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Distinct courses for filter dropdown
  const courses = useMemo(() => {
    const list = new Set(students.map((s) => s.course || 'General'));
    return ['ALL', ...Array.from(list)];
  }, [students]);

  // Filtered student list
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        (s.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.rollNo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.admissionNo || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchCourse = courseFilter === 'ALL' || (s.course || 'General') === courseFilter;
      return matchSearch && matchCourse;
    });
  }, [students, searchTerm, courseFilter]);

  // Sorted student list
  const sortedStudents = useMemo(() => {
    return [...filteredStudents].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredStudents, sortField, sortOrder]);

  // Pagination calculation
  const totalItems = sortedStudents.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedStudents = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return sortedStudents.slice(startIdx, startIdx + pageSize);
  }, [sortedStudents, safePage, pageSize]);

  // Handle sort header click
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const renderSortIndicator = (field) => {
    if (sortField !== field) {
      return <ArrowUpDown size={12} style={{ opacity: 0.4 }} />;
    }
    return sortOrder === 'asc' ? <ArrowUp size={12} color="#38bdf8" /> : <ArrowDown size={12} color="#38bdf8" />;
  };

  const startRecord = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRecord = Math.min(safePage * pageSize, totalItems);

  return (
    <div id="panel-students" role="tabpanel" aria-labelledby="tab-students" className="tab-pane">
      <div className="glass-panel">
        {/* Filter and Action Bar */}
        <div className="panel-header table-actions-header">
          <div className="search-box-wrapper">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search by student name, roll number, or admission ID..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="search-input"
              aria-label="Filter students by name or roll number"
            />
          </div>

          <div className="filter-group">
            <div className="select-wrapper">
              <Filter size={14} className="select-icon" aria-hidden="true" />
              <select
                value={courseFilter}
                onChange={(e) => {
                  setCourseFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="select-input"
                aria-label="Filter by course"
              >
                {courses.map((c) => (
                  <option key={c} value={c}>
                    {c === 'ALL' ? 'All Academic Courses' : c}
                  </option>
                ))}
              </select>
            </div>

            {/* Density Toggle */}
            <button
              className="density-toggle-btn"
              onClick={() => setIsCompact(!isCompact)}
              title={isCompact ? 'Switch to relaxed density' : 'Switch to compact density'}
              aria-label="Toggle table data density"
            >
              <SlidersHorizontal size={14} />
              <span>{isCompact ? 'Relaxed' : 'Compact'}</span>
            </button>

            <button
              className="btn btn-primary"
              onClick={onOpenRegisterStudent}
              aria-label="Enroll and register student"
            >
              <UserPlus size={16} />
              <span>Enroll Student</span>
            </button>
          </div>
        </div>

        {/* Students Table */}
        <div className="table-responsive">
          {paginatedStudents.length > 0 ? (
            <table className={isCompact ? 'compact-mode' : ''}>
              <thead>
                <tr>
                  <th scope="col" className="sortable" onClick={() => handleSort('id')}>
                    <span className="th-content">ID {renderSortIndicator('id')}</span>
                  </th>
                  <th scope="col" className="sortable" onClick={() => handleSort('name')}>
                    <span className="th-content">Full Name {renderSortIndicator('name')}</span>
                  </th>
                  <th scope="col" className="sortable" onClick={() => handleSort('rollNo')}>
                    <span className="th-content">Roll Number {renderSortIndicator('rollNo')}</span>
                  </th>
                  <th scope="col" className="sortable" onClick={() => handleSort('admissionNo')}>
                    <span className="th-content">Admission Number {renderSortIndicator('admissionNo')}</span>
                  </th>
                  <th scope="col" className="sortable" onClick={() => handleSort('course')}>
                    <span className="th-content">Course / Department {renderSortIndicator('course')}</span>
                  </th>
                  <th scope="col">Biometric Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedStudents.map((stu) => {
                  const isActive = stu.status === 'Active' || stu.active;
                  return (
                    <tr key={stu.id}>
                      <td><span className="row-id">#{stu.id}</span></td>
                      <td>
                        <strong>{stu.name}</strong>
                      </td>
                      <td><code>{stu.rollNo}</code></td>
                      <td><span className="text-muted">{stu.admissionNo || `ADM-${stu.rollNo}`}</span></td>
                      <td>
                        <span className="icon-text">
                          <BookOpen size={13} />
                          {stu.course || 'General'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${isActive ? 'badge-success' : 'badge-danger'}`}>
                          {isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <EmptyState
              icon={Users}
              title={searchTerm || courseFilter !== 'ALL' ? 'No Matching Students Found' : 'No Students Enrolled Yet'}
              description={
                searchTerm || courseFilter !== 'ALL'
                  ? 'Try adjusting your search criteria or clearing filters.'
                  : 'Enroll students to store their 512-D neural facial embeddings for automated attendance.'
              }
              actionText={searchTerm || courseFilter !== 'ALL' ? 'Clear Filters' : 'Enroll First Student'}
              onAction={
                searchTerm || courseFilter !== 'ALL'
                  ? () => { setSearchTerm(''); setCourseFilter('ALL'); }
                  : onOpenRegisterStudent
              }
            />
          )}
        </div>

        {/* Pagination Bar */}
        {totalItems > 0 && (
          <div className="pagination-container">
            <div className="pagination-info">
              Showing <strong>{startRecord}</strong>–<strong>{endRecord}</strong> of <strong>{totalItems}</strong> students
            </div>

            <div className="pagination-controls">
              <div className="page-size-selector">
                <span>Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="select-input"
                  style={{ padding: '4px 8px', fontSize: '12px' }}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <button
                className="pagination-btn"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                aria-label="Previous Page"
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </button>

              <span className="pagination-page-indicator">
                Page {safePage} of {totalPages}
              </span>

              <button
                className="pagination-btn"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                aria-label="Next Page"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
