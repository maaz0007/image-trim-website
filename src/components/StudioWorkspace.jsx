import React from 'react';
import { PanelRightOpen, PanelRightClose, X, AlertCircle, Info, Sparkles } from 'lucide-react';

/**
 * Compact Full-Width Studio Workspace matching DpiPage.jsx:
 * - Full-width edge-to-edge card (w-full px-3 sm:px-5 lg:px-6)
 * - Left pane: Compact left-aligned Hero Header + UploadZone/Preview stage + Bottom action row
 * - Right pane: Flush compact side panel drawer (340px–360px) visible cleanly on laptop viewports
 */
export default function StudioWorkspace({
  compactHero = null, // { badge, h1Prefix, h1Accent, subtitle }
  isDrawerOpen,
  onToggleDrawer,
  drawerLabel = 'Tools Panel',
  previewTitle = '',
  previewHeaderExtra = null,
  errorMessage = '',
  warningMessage = '',
  onDismissError = null,
  children,
  actions = null,
  hasSelection = true,
  drawerIcon = null,
  drawerIconBgClass = 'bg-[#6d28d9] dark:bg-[#c190ff] text-[#ffffff] dark:text-[#181e15]',
  drawerTitle = '',
  drawerSubtitle = '',
  onRemove = null,
  removeLabel = 'Remove',
  drawerHeaderExtra = null,
  drawerContent = null,
  belowContent = null,
}) {
  return (
    <div className="w-full px-2.5 sm:px-5 lg:px-6">
      <div
        className={`grid grid-cols-1 gap-3 sm:gap-4 items-start relative ${
          isDrawerOpen
            ? 'lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]'
            : ''
        }`}
      >
        {/* LEFT SIDE CARD: Compact Left-Aligned Hero Header + Main Stage Preview & Bottom Action Row */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-1 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] shadow-sm p-3 sm:p-5 flex flex-col justify-start gap-2.5 transition-all duration-200 animate-fade-up">
          <div>
              {compactHero ? (
                <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-3 pb-3 mb-3 sm:pb-3.5 sm:mb-3.5 border-b border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.08)]">
                  <div className="text-left max-w-2xl">
                    {compactHero.badge && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#e3f2fd] text-[#1976d2] dark:bg-[#1565c0]/30 dark:text-[#90caf9] border border-[#90caf9]/50 mb-1.5">
                        <Sparkles className="w-3 h-3 text-[#6d28d9] dark:text-[#c190ff]" />
                        <span>{compactHero.badge}</span>
                      </div>
                    )}
                    <h1 className="font-primary text-xl sm:text-2xl lg:text-[26px] font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] leading-tight">
                      {compactHero.h1Prefix}{' '}
                      <span className="text-[#6d28d9] dark:text-[#c190ff]">{compactHero.h1Accent}</span>
                    </h1>
                    {compactHero.subtitle && (
                      <p className="text-xs text-[#333333] dark:text-[#d1d2d5] mt-1 leading-snug">
                        {compactHero.subtitle}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onToggleDrawer}
                    aria-expanded={isDrawerOpen}
                    aria-label={isDrawerOpen ? 'Close studio panel drawer' : 'Open studio panel drawer'}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] bg-[#f5f5f7] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                  >
                    {isDrawerOpen ? (
                      <>
                        <PanelRightClose className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                        <span>Hide Panel</span>
                      </>
                    ) : (
                      <>
                        <PanelRightOpen className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                        <span>{drawerLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {previewTitle && (
                      <span className="text-[11px] font-bold text-[#333333] dark:text-[#d1d2d5] uppercase tracking-wider">
                        {previewTitle}
                      </span>
                    )}
                    {previewHeaderExtra}
                  </div>

                  <button
                    type="button"
                    onClick={onToggleDrawer}
                    aria-expanded={isDrawerOpen}
                    aria-label={isDrawerOpen ? 'Close studio panel drawer' : 'Open studio panel drawer'}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] bg-[#f5f5f7] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                  >
                    {isDrawerOpen ? (
                      <>
                        <PanelRightClose className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                        <span>Hide Panel</span>
                      </>
                    ) : (
                      <>
                        <PanelRightOpen className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                        <span>{drawerLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Stage sub-label when compactHero is rendered and previewTitle is set */}
              {compactHero && previewTitle && (
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold text-[#333333] dark:text-[#d1d2d5] uppercase tracking-wider">
                    {previewTitle}
                  </span>
                  {previewHeaderExtra}
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-300 flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                  {onDismissError && (
                    <button
                      type="button"
                      onClick={onDismissError}
                      aria-label="Dismiss error"
                      className="p-0.5 rounded hover:bg-red-100 dark:hover:bg-red-900/40"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {warningMessage && (
                <div
                  role="status"
                  className="mb-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-start gap-2"
                >
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{warningMessage}</span>
                </div>
              )}

              {children}
            </div>

            {actions && (
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 pt-1">
                {actions}
              </div>
            )}
          </div>

          {/* RIGHT SIDE PANEL DRAWER: Separate Sticky Card Flush to Right Screen Edge */}
          {isDrawerOpen && (
            <aside
              aria-label={drawerLabel}
              className="w-full shrink-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-[5.75rem] lg:self-start lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#0b0d0a] shadow-sm p-3.5 sm:p-4 flex flex-col gap-3 transition-all duration-200"
            >
              {/* Drawer File Header Bar (shown when files are loaded) */}
              {hasSelection && (drawerTitle || onRemove || drawerHeaderExtra) && (
                <div className="pb-3 border-b border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
                  {(drawerTitle || onRemove) && (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {drawerIcon && (
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-xs shrink-0 ${drawerIconBgClass}`}
                          >
                            {drawerIcon}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3
                            className="text-xs font-semibold text-[#181e15] dark:text-[#ffffff] truncate"
                            title={typeof drawerTitle === 'string' ? drawerTitle : undefined}
                          >
                            {drawerTitle}
                          </h3>
                          {drawerSubtitle && (
                            <span className="text-[11px] text-[#333333] dark:text-[#d1d2d5] block truncate">
                              {drawerSubtitle}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {onRemove && (
                          <button
                            type="button"
                            onClick={onRemove}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                          >
                            <X className="w-3 h-3" /> {removeLabel}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={onToggleDrawer}
                          aria-label="Collapse side panel drawer"
                          className="p-1 rounded-md text-[#333333] dark:text-[#d1d2d5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors lg:hidden"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {drawerHeaderExtra}
                </div>
              )}

              {/* Drawer Header Extra when no selection yet (e.g. Mode Switcher) */}
              {!hasSelection && drawerHeaderExtra && (
                <div>{drawerHeaderExtra}</div>
              )}

              {/* Drawer Controls Body */}
              <div className="space-y-3">{drawerContent}</div>
            </aside>
          )}

          {/* Optional Below-Workspace Left Section (Scrolls independently while right panel stays sticky) */}
          {belowContent && (
            <div className="min-w-0 lg:col-start-1 lg:row-start-2">
              {belowContent}
            </div>
          )}
      </div>
    </div>
  );
}
