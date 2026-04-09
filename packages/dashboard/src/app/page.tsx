"use client";

import { useAtomValue } from "jotai/react";
import { activePortAtom } from "@/store/sessions";
import { useSessionsSync } from "@/store/sessions";
import { useStreamSync, hasConsoleErrorsAtom, consoleLogsAtom } from "@/store/stream";
import { useActivitySync } from "@/store/activity";
import { activeExtensionsAtom } from "@/store/sessions";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useState } from "react";
import { PanelLeft, PanelRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Viewport } from "@/components/viewport";
import { ActivityFeed } from "@/components/activity-feed";
import { ConsolePanel } from "@/components/console-panel";
import { StoragePanel } from "@/components/storage-panel";
import { ExtensionsPanel } from "@/components/extensions-panel";
import { NetworkPanel } from "@/components/network-panel";
import { SessionTree } from "@/components/session-tree";
import { AgentPanel } from "@/components/agent-panel";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function DashboardPage() {
  const activePort = useAtomValue(activePortAtom);
  useStreamSync(activePort);
  useSessionsSync();
  useActivitySync();

  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [showSessions, setShowSessions] = useState(false);
  const [showAgent, setShowAgent] = useState(true);
  const hasConsoleErrors = useAtomValue(hasConsoleErrorsAtom);
  const activeExtensions = useAtomValue(activeExtensionsAtom);

  const sidePanel = (
    <Tabs defaultValue="agent" className="flex h-full flex-col">
      <div className="shrink-0 px-2 pt-1">
        <TabsList variant="line" className="h-7 w-full">
          <TabsTrigger value="agent" className="text-[11px]">Agent</TabsTrigger>
          <TabsTrigger value="activity" className="text-[11px]">Activity</TabsTrigger>
          <TabsTrigger value="console" className="text-[11px]">
            Console
            {hasConsoleErrors && (
              <span className="ml-1 inline-flex size-1.5 rounded-full bg-destructive" />
            )}
          </TabsTrigger>
          <TabsTrigger value="network" className="text-[11px]">Network</TabsTrigger>
          <TabsTrigger value="storage" className="text-[11px]">Storage</TabsTrigger>
          <TabsTrigger value="extensions" className="text-[11px]">
            Extensions
            {activeExtensions.length > 0 && (
              <span className="ml-1 text-[9px] tabular-nums text-muted-foreground">{activeExtensions.length}</span>
            )}
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="agent" className="min-h-0 flex-1 overflow-hidden">
        <AgentPanel />
      </TabsContent>
      <TabsContent value="activity" className="min-h-0 flex-1 overflow-hidden">
        <ActivityFeed />
      </TabsContent>
      <TabsContent value="console" className="min-h-0 flex-1 overflow-hidden">
        <ConsolePanel />
      </TabsContent>
      <TabsContent value="network" className="min-h-0 flex-1 overflow-hidden">
        <NetworkPanel />
      </TabsContent>
      <TabsContent value="storage" className="min-h-0 flex-1 overflow-hidden">
        <StoragePanel />
      </TabsContent>
      <TabsContent value="extensions" className="min-h-0 flex-1 overflow-hidden">
        <ExtensionsPanel />
      </TabsContent>
    </Tabs>
  );

  if (isDesktop) {
    return (
      <div className="flex h-screen flex-col bg-background overflow-hidden">
        <div className="flex h-10 items-center justify-between border-b bg-muted/20 px-4 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSessions(!showSessions)}
              className={cn(
                "rounded p-1 transition-colors hover:bg-muted",
                showSessions ? "text-primary" : "text-muted-foreground"
              )}
              title="Toggle Sessions Sidebar"
            >
              <PanelLeft className="size-4" />
            </button>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-tight">Agent Browser</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAgent(!showAgent)}
              className={cn(
                "rounded p-1 transition-colors hover:bg-muted",
                showAgent ? "text-primary" : "text-muted-foreground"
              )}
              title="Toggle Agent Sidebar"
            >
              <PanelRight className="size-4" />
            </button>
          </div>
        </div>
        <ResizablePanelGroup
          orientation="horizontal"
          className="min-h-0 flex-1"
        >
          {showSessions && (
            <>
              <ResizablePanel id="sessions" defaultSize="15%" minSize="10%" maxSize="30%">
                <SessionTree />
              </ResizablePanel>
              <ResizableHandle />
            </>
          )}
          <ResizablePanel id="viewport" defaultSize={showAgent ? 70 : 100} minSize={30}>
            <Viewport />
          </ResizablePanel>
          {showAgent && (
            <>
              <ResizableHandle />
              <ResizablePanel id="activity" defaultSize="30%" minSize="15%" maxSize="50%">
                {sidePanel}
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <div className="flex h-10 items-center justify-between border-b bg-muted/20 px-4 shrink-0 md:hidden">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-tight">Agent Browser</span>
      </div>
      <Tabs defaultValue="viewport" className="min-h-0 flex-1 flex flex-col">
        <div className="shrink-0 px-2 pt-2">
          <TabsList className="w-full">
            <TabsTrigger value="sessions">Sessions</TabsTrigger>
            <TabsTrigger value="viewport">Viewport</TabsTrigger>
            <TabsTrigger value="agent">Agent</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="sessions" className="min-h-0 overflow-hidden flex-1">
          <SessionTree />
        </TabsContent>
        <TabsContent value="viewport" className="min-h-0 overflow-hidden flex-1">
          <Viewport />
        </TabsContent>
        <TabsContent value="agent" className="min-h-0 overflow-hidden flex-1">
          <AgentPanel />
        </TabsContent>
        <TabsContent value="activity" className="min-h-0 overflow-hidden flex-1">
          {sidePanel}
        </TabsContent>
      </Tabs>
    </div>
  );
}
