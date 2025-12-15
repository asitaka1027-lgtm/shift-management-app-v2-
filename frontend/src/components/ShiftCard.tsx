import { Shift } from '../types/shift';
import { calculateWorkHours } from '../utils/dateUtils';

interface ShiftCardProps {
  shift: Shift;
  onEdit?: (shift: Shift) => void;
  onDelete?: (shiftId: string) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent, shift: Shift) => void;
}

export default function ShiftCard({ 
  shift, 
  onEdit, 
  onDelete, 
  draggable = false,
  onDragStart 
}: ShiftCardProps) {
  const workHours = calculateWorkHours(shift.startTime, shift.endTime);

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, shift)}
      className={`p-2 rounded text-sm cursor-pointer hover:shadow-md transition-shadow ${
        shift.isFixed
          ? 'bg-blue-100 border border-blue-300'
          : 'bg-gray-100 border border-gray-300'
      } ${draggable ? 'cursor-move' : ''}`}
      onClick={() => onEdit?.(shift)}
    >
      <div className="font-medium text-gray-900">
        {shift.startTime} - {shift.endTime}
      </div>
      {shift.position && (
        <div className="text-xs text-gray-600 mt-1">
          📍 {shift.position}
        </div>
      )}
      <div className="text-xs text-gray-500 mt-1 flex justify-between items-center">
        <span>{workHours.toFixed(1)}h</span>
        {shift.isFixed && (
          <span className="text-blue-600 font-medium">✓ 確定</span>
        )}
      </div>
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm('このシフトを削除しますか？')) {
              onDelete(shift.id);
            }
          }}
          className="mt-2 w-full text-xs py-1 bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
        >
          削除
        </button>
      )}
    </div>
  );
}
