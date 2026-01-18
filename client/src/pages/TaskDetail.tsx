import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Activity, CheckCircle2, Clock, XCircle, Loader2, ArrowLeft, ExternalLink, GitPullRequest } from "lucide-react";
import { useRoute, Link } from "wouter";
import { formatDistanceToNow, format } from "date-fns";

export default function TaskDetail() {
  const [, params] = useRoute("/tasks/:id");
  const taskId = params?.id ? parseInt(params.id) : 0;

  const { data: task, isLoading } = trpc.tasks.get.useQuery({ id: taskId });
  const { data: workflows } = trpc.workflows.getByTaskId.useQuery({ taskId });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-5 w-5" />;
      case 'processing':
      case 'running':
        return <Loader2 className="h-5 w-5 animate-spin" />;
      case 'completed':
      case 'success':
        return <CheckCircle2 className="h-5 w-5" />;
      case 'failed':
      case 'error':
        return <XCircle className="h-5 w-5" />;
      default:
        return <Activity className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'processing':
      case 'running':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'completed':
      case 'success':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'failed':
      case 'error':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Task Not Found</h2>
        <p className="text-muted-foreground mb-4">
          The task you're looking for doesn't exist.
        </p>
        <Link href="/tasks">
          <Button>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tasks
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/tasks">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Task Details</h1>
          <p className="text-muted-foreground">
            Full workflow from input to execution
          </p>
        </div>
        <Badge variant="outline" className={`${getStatusColor(task.status)} text-base px-4 py-2`}>
          {task.status}
        </Badge>
      </div>

      {/* Task Information */}
      <Card>
        <CardHeader>
          <CardTitle>Task Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Description</h3>
            <p className="text-lg">{task.taskDescription}</p>
          </div>

          {task.voiceTranscription && (
            <>
              <Separator />
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Voice Transcription</h3>
                <p className="text-sm bg-muted p-3 rounded-md">
                  🎤 "{task.voiceTranscription}"
                </p>
              </div>
            </>
          )}

          <Separator />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Source</h3>
              <p className="text-sm">
                {task.source === 'voice' ? '🎤 Voice Input' : '✍️ Manual Entry'}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Priority</h3>
              <Badge variant="outline" className={
                task.priority === 'high' ? 'bg-red-500/10 text-red-500' :
                task.priority === 'medium' ? 'bg-orange-500/10 text-orange-500' :
                'bg-blue-500/10 text-blue-500'
              }>
                {task.priority}
              </Badge>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Created</h3>
              <p className="text-sm">{format(new Date(task.createdAt), 'PPp')}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">Last Updated</h3>
              <p className="text-sm">{formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Workflow Execution Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Workflow Execution</CardTitle>
          <CardDescription>
            Step-by-step progress through the automation pipeline
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!workflows || workflows.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No workflow executions yet</p>
            </div>
          ) : (
            <div className="space-y-6">
              {workflows.map((workflow, index) => (
                <div key={workflow.id} className="relative">
                  {index < workflows.length - 1 && (
                    <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-border" />
                  )}
                  
                  <div className="flex gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getStatusColor(workflow.status)}`}>
                      {getStatusIcon(workflow.status)}
                    </div>
                    
                    <div className="flex-1 pb-6">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">{workflow.workflowName}</h4>
                          <p className="text-sm text-muted-foreground">
                            {workflow.startedAt && format(new Date(workflow.startedAt), 'PPp')}
                          </p>
                        </div>
                        <Badge variant="outline" className={getStatusColor(workflow.status)}>
                          {workflow.status}
                        </Badge>
                      </div>

                      {workflow.openaiAnalysis && (
                        <div className="mt-3 p-3 bg-muted rounded-md">
                          <h5 className="text-sm font-medium mb-1">OpenAI Analysis</h5>
                          <p className="text-sm text-muted-foreground">{workflow.openaiAnalysis}</p>
                        </div>
                      )}

                      {workflow.cursorAgentId && (
                        <div className="mt-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-md">
                          <h5 className="text-sm font-medium text-blue-500 mb-1">Cursor Agent</h5>
                          <p className="text-sm text-muted-foreground">
                            Agent ID: {workflow.cursorAgentId}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Status: {workflow.cursorStatus}
                          </p>
                        </div>
                      )}

                      {workflow.errorMessage && (
                        <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-md">
                          <h5 className="text-sm font-medium text-red-500 mb-1">Error</h5>
                          <p className="text-sm text-muted-foreground">{workflow.errorMessage}</p>
                        </div>
                      )}

                      {workflow.completedAt && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Completed {formatDistanceToNow(new Date(workflow.completedAt), { addSuffix: true })}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pull Requests */}
      {workflows && workflows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitPullRequest className="h-5 w-5" />
              Pull Requests
            </CardTitle>
            <CardDescription>
              Code changes created by Cursor agent
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <GitPullRequest className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Pull request tracking coming soon</p>
              <p className="text-xs mt-2">
                Check your GitHub repository for PRs created by Cursor
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
