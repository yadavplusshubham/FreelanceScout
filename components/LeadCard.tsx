
import React from 'react';
import { BusinessLead } from '../types';

interface LeadCardProps {
  lead: BusinessLead;
  onShortlist: (lead: BusinessLead) => void;
  isShortlisted: boolean;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead, onShortlist, isShortlisted }) => {
  return (
    <div className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 hover:border-blue-200 dark:hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300">
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors truncate">
            {lead.name}
          </h3>
          <div className="flex items-center gap-1 mt-1 text-slate-400 dark:text-slate-500">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            <span className="text-xs font-medium uppercase tracking-tight truncate">{lead.address}</span>
          </div>
        </div>
        <button
          onClick={() => onShortlist(lead)}
          aria-label={isShortlisted ? `Remove ${lead.name} from shortlist` : `Add ${lead.name} to shortlist`}
          className={`shrink-0 w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 ${
            isShortlisted 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-blue-500/20' 
              : 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill={isShortlisted ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </button>
      </div>

      <div className="mt-6">
        <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-[10px] font-bold uppercase tracking-wider mb-3">
          Potential Opportunity
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
          {lead.potentialNeed}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <a
          href={lead.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center h-11 bg-slate-900 dark:bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors shadow-sm"
        >
          Map View
        </a>
        {lead.website && (
          <a
            href={lead.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center h-11 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
          >
            Details
          </a>
        )}
      </div>
    </div>
  );
};

export default LeadCard;
