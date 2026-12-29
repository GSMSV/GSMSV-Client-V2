// Generated from GSMSV-Contracts-V2@5c57d8bd6f4e1b025206a0d36540b61c8aee2fdc by npm run contracts:generate.
export interface components {
    schemas: {
        app_AppName: string;
        app_CreateAppRequest: {
            name: components["schemas"]["app_AppName"];
        };
        app_UpdateAppRequest: {
            name: components["schemas"]["app_AppName"];
        };
        app_Owner: {
            type: "user" | "team";
            id: string;
            name: string;
        };
        app_AppPermissions: {
            view: boolean;
            update: boolean;
            extend: boolean;
            delete: boolean;
        } & {
            [key: string]: boolean;
        };
        app_AppEnvironment: {
            id: string;
            name: string;
        };
        app_AppSummary: {
            grn: string;
            id: string;
            name: string;
            owner: components["schemas"]["app_Owner"];
            status: string;
            created_by: string;
            created_at: string;
            updated_at: string;
            expires_at: string;
            permissions: components["schemas"]["app_AppPermissions"];
        };
        app_AppDetail: components["schemas"]["app_AppSummary"] & {
            envs: components["schemas"]["app_AppEnvironment"][];
            services: string[];
            domains: string[];
            deployments: string[];
        };
        app_AppPage: {
            items: components["schemas"]["app_AppSummary"][];
            next_cursor: string | null;
        };
        app_AppOperationResponse: {
            operation: components["schemas"]["operation_OperationRef"];
            resource: components["schemas"]["app_AppDetail"];
        };
        app_SubdomainAvailability: {
            available: boolean;
            reason: "taken" | "reserved" | "invalid_format" | null;
        };
        app_cell_CellStatus: "unknown" | "running" | "sleeping" | "deploying" | "restarting" | "crashed";
        app_cell_VariableView: {
            name: string;
            secret: boolean;
            value: string | null;
        };
        app_cell_DatabaseRef: {
            grn: string;
        };
        app_cell_CellPermissions: {
            view: boolean;
            update: boolean;
        } & {
            [key: string]: boolean;
        };
        app_cell_CellDetail: {
            service_id: string;
            env_id: string;
            status: components["schemas"]["app_cell_CellStatus"];
            url: string | null;
            subdomain: string | null;
            memory_mb: number;
            cpu: number;
            always_on: boolean;
            run_in_non_production: boolean;
            database: components["schemas"]["app_cell_DatabaseRef"] | null;
            variables: components["schemas"]["app_cell_VariableView"][];
            current_deployment: string | null;
            restart_count: number;
            permissions: components["schemas"]["app_cell_CellPermissions"];
        };
        app_cell_UpdateCellRequest: {
            memory_mb?: number;
            cpu?: number;
            always_on?: boolean;
            database_grn?: string | null;
            run_in_non_production?: boolean;
        };
        app_cell_UpdateCellResponse: components["schemas"]["app_cell_CellDetail"] & {
            restart_required: boolean;
        };
        app_deployment_DeploymentStatus: "queued" | "building" | "deploying" | "succeeded" | "failed";
        app_deployment_DeploymentTrigger: "archive" | "console";
        app_deployment_CreateConsoleDeploymentRequest: {
            commit?: string;
        };
        app_deployment_DeploymentRef: {
            id: string;
            status: components["schemas"]["app_deployment_DeploymentStatus"];
            trigger: components["schemas"]["app_deployment_DeploymentTrigger"];
        };
        app_deployment_DeploymentCommit: {
            sha: string;
            message: string | null;
            branch: string | null;
        };
        app_deployment_DeploymentSender: {
            github_login: string | null;
            gsmsv_name: string | null;
        };
        app_deployment_DeploymentSummary: {
            id: string;
            service_id: string;
            env_id: string;
            status: components["schemas"]["app_deployment_DeploymentStatus"];
            skip_reason: null;
            trigger: components["schemas"]["app_deployment_DeploymentTrigger"];
            commit: components["schemas"]["app_deployment_DeploymentCommit"] | null;
            image: string | null;
            sender: components["schemas"]["app_deployment_DeploymentSender"];
            created_at: string;
        };
        app_deployment_DeploymentPage: {
            items: components["schemas"]["app_deployment_DeploymentSummary"][];
            next_cursor: string | null;
        };
        app_deployment_DeploymentStepName: "ci" | "approval" | "build" | "pre_deploy" | "deploy";
        app_deployment_DeploymentStepStatus: "pending" | "running" | "succeeded" | "failed" | "skipped" | "not_required";
        app_deployment_DeploymentStep: {
            name: components["schemas"]["app_deployment_DeploymentStepName"];
            status: components["schemas"]["app_deployment_DeploymentStepStatus"];
            builder: "dockerfile" | "auto" | null;
            started_at: string | null;
            finished_at: string | null;
            duration_seconds: number | null;
        };
        app_deployment_DeploymentDetail: {
            id: string;
            service_id: string;
            env_id: string;
            status: components["schemas"]["app_deployment_DeploymentStatus"];
            skip_reason: null;
            trigger: components["schemas"]["app_deployment_DeploymentTrigger"];
            commit: components["schemas"]["app_deployment_DeploymentCommit"] | null;
            image: string | null;
            sender: components["schemas"]["app_deployment_DeploymentSender"];
            steps: components["schemas"]["app_deployment_DeploymentStep"][];
            approval: null;
            created_at: string;
            updated_at: string;
        };
        app_deployment_DeploymentOperationResponse: {
            operation: components["schemas"]["operation_OperationRef"];
            resource: components["schemas"]["app_deployment_DeploymentRef"];
        };
        app_environment_EnvironmentKind: "standard";
        app_environment_EnvironmentSummary: {
            id: string;
            name: string;
            kind: components["schemas"]["app_environment_EnvironmentKind"];
            branch: string | null;
            auto_deploy: boolean;
            wait_for_ci: boolean;
            created_at: string;
            updated_at: string;
        };
        app_environment_EnvironmentCell: {
            service_id: string;
            memory_mb: number;
            always_on: boolean;
        };
        app_environment_EnvironmentPermissions: {
            view: boolean;
            update: boolean;
            delete: boolean;
        } & {
            [key: string]: boolean;
        };
        app_environment_EnvironmentDetail: components["schemas"]["app_environment_EnvironmentSummary"] & {
            cells: components["schemas"]["app_environment_EnvironmentCell"][];
            permissions: components["schemas"]["app_environment_EnvironmentPermissions"];
        };
        app_environment_UpdateEnvironmentRequest: {
            branch?: string;
            auto_deploy?: boolean;
            wait_for_ci?: boolean;
        };
        app_environment_EnvironmentPage: {
            items: components["schemas"]["app_environment_EnvironmentSummary"][];
            next_cursor: string | null;
        };
        app_service_ServiceName: string;
        app_service_ServiceType: "web" | "worker";
        app_service_ServiceStatus: "active" | "deleting";
        app_service_Subdomain: string;
        app_service_GithubSource: {
            type: "github";
            connection_id: string;
            repo: string;
            root_dir?: string | null;
            watch_paths?: string[];
        };
        app_service_RegistryAuth: {
            username: string;
            password: string;
        };
        app_service_ImageSource: {
            type: "image";
            image: string;
            registry_auth?: components["schemas"]["app_service_RegistryAuth"] | null;
        };
        app_service_ImageSourceView: {
            type: "image";
            image: string;
            has_registry_auth: boolean;
        };
        app_service_ArchiveSource: {
            type: "archive";
        };
        app_service_ServiceSource: components["schemas"]["app_service_GithubSource"] | components["schemas"]["app_service_ImageSource"] | components["schemas"]["app_service_ArchiveSource"];
        app_service_ServiceSourceView: components["schemas"]["app_service_GithubSource"] | components["schemas"]["app_service_ImageSourceView"] | components["schemas"]["app_service_ArchiveSource"];
        app_service_ServiceSettings: {
            start_command?: string | null;
            public?: boolean;
            subdomain?: components["schemas"]["app_service_Subdomain"] | null;
            healthcheck_path?: string | null;
            pre_deploy_command?: string | null;
            pre_deploy_timeout_sec?: number;
        };
        app_service_CreateServiceRequest: components["schemas"]["app_service_ServiceSettings"] & {
            name: components["schemas"]["app_service_ServiceName"];
            type: components["schemas"]["app_service_ServiceType"];
            source: components["schemas"]["app_service_ServiceSource"];
        } & unknown & unknown;
        app_service_UpdateServiceRequest: components["schemas"]["app_service_ServiceSettings"] & {
            name?: components["schemas"]["app_service_ServiceName"];
            source?: components["schemas"]["app_service_ServiceSource"];
        };
        app_service_ServiceCreated: {
            id: string;
            name: string;
            type: components["schemas"]["app_service_ServiceType"];
        };
        app_service_ServiceSummary: {
            id: string;
            name: string;
            type: components["schemas"]["app_service_ServiceType"];
            status: components["schemas"]["app_service_ServiceStatus"];
            source: components["schemas"]["app_service_ServiceSourceView"];
            created_at: string;
            updated_at: string;
        };
        app_service_ServicePermissions: {
            view: boolean;
            update: boolean;
            delete: boolean;
        } & {
            [key: string]: boolean;
        };
        app_service_ServiceDetail: components["schemas"]["app_service_ServiceSummary"] & components["schemas"]["app_service_ServiceSettings"] & {
            permissions: components["schemas"]["app_service_ServicePermissions"];
        };
        app_service_UpdateServiceResponse: components["schemas"]["app_service_ServiceDetail"] & {
            overridden_by_config_file: string[];
        };
        app_service_ServicePage: {
            items: components["schemas"]["app_service_ServiceSummary"][];
            next_cursor: string | null;
        };
        app_service_ServiceOperationResponse: {
            operation: components["schemas"]["operation_OperationRef"];
            resource: {
                id: string;
                status: components["schemas"]["app_service_ServiceStatus"];
            };
        };
        app_variable_PutVariableRequest: {
            value: string;
            secret: boolean;
        };
        app_variable_PutVariableResponse: {
            name: string;
            secret: boolean;
            value: string | null;
            restarting: boolean;
        };
        audit_AuditEventType: "vm_credentials_read" | "vm_power" | "vm_resize" | "vm_delete" | "database_credentials_read" | "database_password_rotate" | "database_delete" | "database_backup_download" | "database_backup_restore" | "database_deleted_recover" | "team_devops_granted" | "team_devops_revoked" | "team_leader_transferred" | "team_approved" | "team_rejected" | "team_dissolution_requested" | "team_dissolution_approved" | "user_connection_create" | "user_connection_delete";
        audit_AuditLog: {
            id: string;
            request_id: string | null;
            actor_type: "user" | "admin" | "system";
            actor_id: string | null;
            event_type: components["schemas"]["audit_AuditEventType"];
            target: string;
            details: {
                [key: string]: string;
            };
            created_at: string;
        };
        audit_AuditLogPage: {
            items: components["schemas"]["audit_AuditLog"][];
            next_cursor: string | null;
        };
        auth_TokenExchangeRequest: {
            code: string;
        };
        auth_TokenExchangeResponse: {
            user: components["schemas"]["auth_LoginUser"];
            redirect: string;
        };
        auth_LoginUser: {
            id: string;
            name: string;
            role: "user" | "admin";
        };
        auth_CallbackErrorCode: "OAUTH_STATE_INVALID" | "OAUTH_EXCHANGE_FAILED" | "NOT_ENROLLED" | "UPSTREAM_UNAVAILABLE" | "ACCOUNT_INACTIVE" | "RATE_LIMITED";
        components_common_ErrorResponse: {
            code: string;
            message: string;
            request_id: string;
            details?: {
                [key: string]: unknown;
            };
        };
        components_common_FieldErrorDetail: {
            field?: string;
            reason: string;
        };
        database_DatabaseName: string;
        database_DatabaseEngine: "mysql" | "postgresql";
        database_DatabaseStatus: "creating" | "active" | "suspended" | "deleting" | "restoring" | "failed";
        database_CreateDatabaseRequest: {
            name: components["schemas"]["database_DatabaseName"];
            engine: components["schemas"]["database_DatabaseEngine"];
        };
        database_RenameDatabaseRequest: {
            name: components["schemas"]["database_DatabaseName"];
        };
        database_RenameDatabaseResponse: {
            grn: string;
            name: string;
        };
        database_Owner: {
            type: "user" | "team";
            id: string;
            name: string;
        };
        database_Storage: {
            used_gb: number;
        };
        database_DatabaseSummary: {
            grn: string;
            name: string;
            engine: components["schemas"]["database_DatabaseEngine"];
            isolation: "shared" | "dedicated";
            status: components["schemas"]["database_DatabaseStatus"];
            write_locked: boolean;
            storage: components["schemas"]["database_Storage"];
            expires_at: string;
        };
        database_DatabaseSummaryPage: {
            items: components["schemas"]["database_DatabaseSummary"][];
            next_cursor: string | null;
        };
        database_DatabaseDetail: {
            grn: string;
            id: string;
            name: string;
            owner: components["schemas"]["database_Owner"];
            engine: components["schemas"]["database_DatabaseEngine"];
            isolation: "shared" | "dedicated";
            status: components["schemas"]["database_DatabaseStatus"];
            write_locked: boolean;
            connection: {
                host: string;
                port: number;
                database: string;
                username: string;
                tls: boolean;
            };
            storage: {
                used_gb: number;
                owner_total_used_gb: number;
                owner_limit_gb: number;
            };
            max_connections: number;
            created_by: {
                name: string;
            };
            created_at: string;
            updated_at: string;
            expires_at: string;
            permissions: {
                [key: string]: boolean;
            };
        };
        database_DatabaseCredentials: {
            host: string;
            port: number;
            database: string;
            username: string;
            password: string;
            jdbc_url: string;
        };
        database_PasswordRotationResponse: {
            password: string;
            rotated_at: string;
            reconnected: {
                functions: number;
                app_cells: number;
            };
        };
        database_Backup: {
            id: string;
            kind: "daily" | "pre_restore";
            created_at: string;
            size_mb: number;
            expires_at: string;
        };
        database_RestoreBackupRequest: {
            confirm_name: string;
        };
        database_RestoreDeletedDatabaseRequest: {
            backup_file: string;
            owner?: string;
        };
        database_OperationRef: components["schemas"]["operation_OperationRef"];
        database_DatabaseOperationResponse: {
            operation: components["schemas"]["database_OperationRef"];
            resource: {
                grn: string;
                status: components["schemas"]["database_DatabaseStatus"];
            };
        };
        database_RestoreOperationResponse: {
            operation: components["schemas"]["database_OperationRef"];
            resource: {
                grn: string;
                status: components["schemas"]["database_DatabaseStatus"];
            };
            pre_restore_backup: {
                id: string;
            };
        };
        monitoring_Health: {
            status: "UP" | "DOWN";
        };
        monitoring_Notification: {
            id: string;
            kind: string;
            category: string;
            group: string;
            title: string;
            body: string;
            resource: {
                grn: string;
                name: string;
            } | null;
            read: boolean;
            created_at: string;
        };
        monitoring_NotificationList: {
            items: components["schemas"]["monitoring_Notification"][];
            unread_count: number;
        };
        monitoring_NotificationSettingItem: {
            group: string;
            email: boolean;
            discord: boolean;
            locked: boolean;
        };
        monitoring_NotificationSettings: {
            channels: {
                email: string;
                discord: {
                    connected: boolean;
                };
            };
            items: components["schemas"]["monitoring_NotificationSettingItem"][];
        };
        monitoring_UpdateNotificationSettingsRequest: {
            items: {
                group: string;
                email: boolean;
                discord: boolean;
            }[];
        };
        monitoring_Allocation: {
            allocated: number;
            allocatable: number | null;
        };
        monitoring_InfraNode: {
            node: string;
            online: boolean;
            usage: {
                cpu_percent: number;
                memory_used_gb: number;
                memory_total_gb: number;
                uptime_sec: number;
            } | null;
            allocation: {
                vcpu: components["schemas"]["monitoring_Allocation"];
                ram_gb: components["schemas"]["monitoring_Allocation"];
                ssd_gb: components["schemas"]["monitoring_Allocation"];
            };
            clone_queue_length: number;
        };
        monitoring_AdminResource: {
            grn: string;
            type: "vm" | "fn" | "db" | "app";
            name: string;
            node?: string | null;
            vmid?: number | null;
            owner_email: string;
            status: string;
            power_state?: string | null;
        };
        monitoring_AdminResourcePage: {
            items: components["schemas"]["monitoring_AdminResource"][];
            next_cursor: string | null;
        };
        monitoring_NodeVm: {
            vmid: number;
            proxmox_name: string;
            classification: "managed" | "orphan" | "unmanaged";
            grn: string | null;
        };
        network_SyncStatus: "pending" | "synced" | "failed";
        network_Protocol: "tcp" | "udp";
        network_PortForward: {
            id: string;
            kind: "ssh" | "http" | "svc" | "custom";
            external_port: number;
            internal_port: number;
            protocol: components["schemas"]["network_Protocol"];
            allowed_source: string | null;
            description: string | null;
        };
        network_PortForwardList: {
            items: components["schemas"]["network_PortForward"][];
            public_host: string;
            limits: {
                custom: number;
            };
        };
        network_CreatePortForwardRequest: {
            internal_port: number;
            protocol: components["schemas"]["network_Protocol"];
            allowed_source?: string;
            description?: string;
        };
        network_CreatePortForwardResponse: {
            id: string;
            external_port: number;
            internal_port: number;
            protocol: components["schemas"]["network_Protocol"];
            sync_status: components["schemas"]["network_SyncStatus"];
        };
        network_RestoreDefaultsResponse: {
            restored: number;
            items: {
                id: string;
                kind: "ssh" | "http" | "svc";
                external_port: number;
            }[];
        };
        network_Domain: {
            id: string;
            subdomain: string;
            url: string;
            internal_port: number;
            sync_status: components["schemas"]["network_SyncStatus"];
        };
        network_DomainList: {
            items: components["schemas"]["network_Domain"][];
            limits: {
                per_vm: number;
            };
        };
        network_Subdomain: string;
        network_CreateDomainRequest: {
            subdomain: components["schemas"]["network_Subdomain"];
            internal_port: number;
        };
        network_UpdateDomainRequest: {
            subdomain?: components["schemas"]["network_Subdomain"] | null;
            internal_port?: number | null;
        };
        network_FirewallRule: {
            id: string;
            action: "accept" | "drop" | "reject";
            direction: "in" | "out";
            protocol: "tcp" | "udp" | "icmp";
            dport: string | null;
            source: string | null;
        };
        network_FirewallRulePage: {
            enabled: boolean;
            items: components["schemas"]["network_FirewallRule"][];
            limits: {
                per_vm: number;
            };
            next_cursor: string | null;
        };
        network_CreateFirewallRuleRequest: {
            action?: "accept" | "drop" | "reject";
            direction?: "in" | "out";
            protocol?: "tcp" | "udp" | "icmp";
            dport?: string;
            source?: string;
        };
        operation_OperationStatus: "queued" | "running" | "succeeded" | "failed" | "canceled";
        operation_OperationStage: "queued" | "cloning" | "configuring" | "booting" | "networking" | "running";
        operation_OperationType: string;
        operation_OperationError: {
            code: string;
            message: string;
            retryable: boolean;
        };
        operation_Operation: {
            id: string;
            type: components["schemas"]["operation_OperationType"];
            resource: {
                grn: string;
            } | {
                id: string;
            };
            status: components["schemas"]["operation_OperationStatus"];
            stage: components["schemas"]["operation_OperationStage"];
            queue_position: number;
            error: components["schemas"]["operation_OperationError"] | null;
            created_at: string;
            updated_at: string;
            finished_at: string | null;
        } & ({
            status: "failed";
            error: components["schemas"]["operation_OperationError"];
        } | {
            status: "queued" | "running" | "succeeded" | "canceled";
            error: null;
        });
        operation_OperationRef: {
            id: string;
            type: components["schemas"]["operation_OperationType"];
            status: components["schemas"]["operation_OperationStatus"];
            stage: components["schemas"]["operation_OperationStage"];
        };
        quota_QuotaUsage: {
            used: number;
            limit: number;
        };
        quota_VmQuotaUsage: {
            used: number;
            limit: number | null;
        };
        quota_StorageQuotaUsage: {
            used: number;
            limit: number;
        };
        quota_MaxCreatable: {
            vcpu: number | null;
            ram_gb: number | null;
            ssd_gb: number | null;
        };
        quota_MyQuota: {
            vm: {
                vcpu: components["schemas"]["quota_VmQuotaUsage"];
                ram_gb: components["schemas"]["quota_VmQuotaUsage"];
                ssd_gb: components["schemas"]["quota_VmQuotaUsage"];
                max_creatable: components["schemas"]["quota_MaxCreatable"];
            };
            db: {
                count: components["schemas"]["quota_QuotaUsage"];
                shared_storage_gb: components["schemas"]["quota_StorageQuotaUsage"];
            };
            fn: {
                count: components["schemas"]["quota_QuotaUsage"];
                daily_executions: components["schemas"]["quota_QuotaUsage"];
            };
            app: {
                count: components["schemas"]["quota_QuotaUsage"];
                memory_mb: components["schemas"]["quota_QuotaUsage"];
                always_on: components["schemas"]["quota_QuotaUsage"];
            };
        };
        team_TeamName: string;
        team_TeamStatus: "pending" | "approved" | "rejected" | "dissolution_requested" | "dissolving" | "dissolved";
        team_TeamRole: "leader" | "devops" | "member";
        team_CreateTeamRequest: {
            name: components["schemas"]["team_TeamName"];
        };
        team_CreateTeamResponse: {
            id: string;
            name: string;
            status: components["schemas"]["team_TeamStatus"];
            my_role: components["schemas"]["team_TeamRole"];
            created_at: string;
        };
        team_TeamSummary: {
            id: string;
            name: string;
            status: components["schemas"]["team_TeamStatus"];
            my_role: components["schemas"]["team_TeamRole"];
            member_count: number;
        };
        team_TeamSummaryPage: {
            items: components["schemas"]["team_TeamSummary"][];
            next_cursor: string | null;
        };
        team_TeamMember: {
            member_id: string;
            name: string;
            email: string;
            role: components["schemas"]["team_TeamRole"];
            profile_image_url: string | null;
        };
        team_AdminTeamStatusFilter: "pending" | "approved" | "rejected" | "dissolution_requested" | "dissolving" | "dissolved";
        team_AdminTeamSummary: {
            id: string;
            name: components["schemas"]["team_TeamName"];
            status: components["schemas"]["team_TeamStatus"];
            leader: {
                name: string;
                email: string;
            };
            member_count: number;
            created_at: string;
        };
        team_AdminTeamPage: {
            items: components["schemas"]["team_AdminTeamSummary"][];
            next_cursor: string | null;
        };
        team_AdminTeamStatusResponse: {
            id: string;
            status: components["schemas"]["team_TeamStatus"];
        };
        team_RejectTeamRequest: {
            reason: string;
        };
        team_RejectedTeamResponse: {
            id: string;
            status: "rejected";
            rejection_reason: string;
        };
        team_QuotaUsage: {
            used: number;
            limit: number;
        };
        team_TeamQuota: {
            vm: {
                vcpu: components["schemas"]["team_QuotaUsage"];
                ram_gb: components["schemas"]["team_QuotaUsage"];
                ssd_gb: components["schemas"]["team_QuotaUsage"];
            };
        };
        team_TeamPermissions: {
            invite_member: boolean;
            remove_member: boolean;
            grant_devops: boolean;
            revoke_devops: boolean;
            transfer_leader: boolean;
            disband_team: boolean;
            leave_team: boolean;
            resubmit_team: boolean;
        } & {
            [key: string]: boolean;
        };
        team_TeamDetail: {
            id: string;
            name: string;
            status: components["schemas"]["team_TeamStatus"];
            rejection_reason: string | null;
            my_role: components["schemas"]["team_TeamRole"] | null;
            members: components["schemas"]["team_TeamMember"][];
            quota: components["schemas"]["team_TeamQuota"] | null;
            permissions: components["schemas"]["team_TeamPermissions"];
        };
        team_TeamUsageAmount: {
            used: number;
            limit: number;
        };
        team_TeamStorageUsage: {
            used: number;
            limit: number;
        };
        team_TeamUsage: {
            team_id: string;
            vm: {
                vcpu: components["schemas"]["team_TeamUsageAmount"];
                ram_gb: components["schemas"]["team_TeamUsageAmount"];
                ssd_gb: components["schemas"]["team_TeamUsageAmount"];
            };
            db: {
                count: components["schemas"]["team_TeamUsageAmount"];
                dedicated: components["schemas"]["team_TeamUsageAmount"];
                storage_gb: components["schemas"]["team_TeamStorageUsage"];
                write_locked: boolean;
            };
            app: {
                count: components["schemas"]["team_TeamUsageAmount"];
                memory_mb: components["schemas"]["team_TeamUsageAmount"];
                always_on: components["schemas"]["team_TeamUsageAmount"];
            };
            updated_at: string | null;
        };
        team_ResubmitTeamRequest: {
            name?: components["schemas"]["team_TeamName"];
        };
        team_LeaderTransferRequest: {
            member_id: string;
        };
        team_LeaderTransferResponse: {
            leader_member_id: string;
            my_role: components["schemas"]["team_TeamRole"] | null;
        };
        team_TeamMemberRoleChangeRequest: {
            role: "devops" | "member";
        };
        team_TeamMemberRoleChangeResponse: {
            member_id: string;
            role: "devops" | "member";
        };
        team_DissolutionPreviewResponse: {
            team_id: string;
            resources: {
                grn: string;
                type: "vm" | "db" | "app";
                name: string;
            }[];
        };
        team_TeamDissolutionRequestResponse: {
            status: "dissolution_requested";
        };
        team_TeamDissolutionAcceptedResponse: {
            operation: {
                id: string;
                type: "team.dissolve";
                status: "queued" | "running" | "succeeded" | "failed" | "canceled";
                stage: "queued" | "running";
                created_at: string;
            };
            resource: {
                id: string;
                status: "dissolving";
            };
        };
        team_ResubmitTeamResponse: {
            id: string;
            status: components["schemas"]["team_TeamStatus"];
        };
        team_InviteMemberRequest: {
            email: string;
        };
        team_MessageResponse: {
            message: string;
        };
        team_Invitation: {
            id: string;
            email: string;
            sent_at: string;
            expires_at: string;
        };
        team_InvitationPage: {
            items: components["schemas"]["team_Invitation"][];
            next_cursor: string | null;
        };
        team_AcceptInvitationRequest: {
            token: string;
        };
        team_AcceptInvitationResponse: {
            team: {
                id: string;
                name: string;
            };
            my_role: components["schemas"]["team_TeamRole"];
        };
        vm_CreateVmRequest: {
            name: components["schemas"]["vm_VmName"];
            image: string;
            vcpu: number;
            ram_gb: number;
            ssd_gb: number;
            purpose: components["schemas"]["vm_VmPurpose"];
        };
        vm_UpdateVmRequest: {
            name?: components["schemas"]["vm_VmName"];
            purpose?: components["schemas"]["vm_VmPurpose"];
        };
        vm_UpdateVmResponse: {
            grn: string;
            name: string;
            purpose: string | null;
        };
        vm_PowerVmRequest: {
            action: "start" | "stop" | "shutdown" | "reboot";
        };
        vm_ExtendVmResponse: {
            expires_at: string;
            previous_expires_at: string;
        };
        vm_ExtensionNotYetAvailableDetails: {
            available_from: string;
        };
        vm_ResizeVmRequest: {
            vcpu?: number;
            ram_gb?: number;
            ssd_gb?: number;
        };
        vm_DiskShrinkDetails: {
            current_ssd_gb: number;
            requested_ssd_gb: number;
        };
        vm_VmPurpose: string;
        vm_VmName: string;
        vm_BelowMinSpecDetails: {
            image: string;
            min: components["schemas"]["vm_VmImageMin"];
        };
        vm_PoolExhaustedDetails: {
            scope: "personal" | "team";
        };
        vm_QuotaExceededDetails: {
            scope: "personal" | "team";
            limit: components["schemas"]["vm_VmSpec"];
            used: components["schemas"]["vm_VmQuotaAmount"];
            requested: components["schemas"]["vm_VmQuotaAmount"];
            exceeded: ("vcpu" | "ram_gb" | "ssd_gb")[];
        };
        vm_VmQuotaAmount: {
            vcpu: number;
            ram_gb: number;
            ssd_gb: number;
        };
        vm_VmOperationAcceptedResponse: {
            operation: components["schemas"]["operation_OperationRef"];
            resource: {
                grn: string;
                status: components["schemas"]["vm_VmStatus"];
            };
        };
        vm_VmImage: {
            id: string;
            name: string;
            min: components["schemas"]["vm_VmImageMin"];
        };
        vm_VmImageMin: {
            vcpu: number;
            ram_gb: number;
            ssd_gb: number;
        };
        vm_VmStatus: "creating" | "active" | "suspended" | "deleting" | "failed";
        vm_VmPowerState: "running" | "stopped" | "unknown";
        vm_VmSpec: {
            vcpu: number;
            ram_gb: number;
            ssd_gb: number;
        };
        vm_VmUsage: {
            cpu_percent: number;
            memory_percent: number;
            uptime_sec: number;
        } | null;
        vm_VmOwner: {
            type: "user" | "team";
            id: string;
            name: string;
        };
        vm_VmListPermissions: {
            delete: boolean;
            power: boolean;
            extend: boolean;
        };
        vm_VmPermissions: {
            view: boolean;
            view_access_info: boolean;
            update: boolean;
            delete: boolean;
            power: boolean;
            resize: boolean;
            snapshot: boolean;
            port_forward: boolean;
            firewall: boolean;
            domain: boolean;
            extend: boolean;
        };
        vm_VmSummary: {
            grn: string;
            id: string;
            name: string;
            owner: components["schemas"]["vm_VmOwner"];
            status: components["schemas"]["vm_VmStatus"];
            power_state: components["schemas"]["vm_VmPowerState"];
            image: string;
            spec: components["schemas"]["vm_VmSpec"];
            usage: components["schemas"]["vm_VmUsage"];
            internal_ip: string | null;
            purpose: string | null;
            created_at: string;
            expires_at: string;
            permissions: components["schemas"]["vm_VmListPermissions"];
        };
        vm_VmSummaryPage: {
            items: components["schemas"]["vm_VmSummary"][];
            next_cursor: string | null;
        };
        vm_VmSsh: {
            user: string;
            host: string;
            port: number;
            command: string;
        } | null;
        vm_VmSnapshot: {
            id: string;
            name: string;
            type: "manual" | "auto";
            created_at: string;
        };
        vm_VmDetail: {
            grn: string;
            id: string;
            name: string;
            owner: components["schemas"]["vm_VmOwner"];
            status: components["schemas"]["vm_VmStatus"];
            power_state: components["schemas"]["vm_VmPowerState"];
            image: string;
            spec: components["schemas"]["vm_VmSpec"];
            usage: components["schemas"]["vm_VmUsage"];
            internal_ip: string | null;
            purpose: string | null;
            initialized: boolean;
            restart_required: boolean;
            ssh: components["schemas"]["vm_VmSsh"];
            auto_snapshot: boolean;
            snapshots: components["schemas"]["vm_VmSnapshot"][];
            port_forwards: components["schemas"]["network_PortForward"][];
            domains: components["schemas"]["network_Domain"][];
            firewall_rules: components["schemas"]["network_FirewallRule"][];
            created_by: string;
            created_at: string;
            updated_at: string;
            expires_at: string;
            permissions: components["schemas"]["vm_VmPermissions"];
        };
        vm_VmCredentials: {
            user: string;
            initial_password: string;
            notice: string;
        };
        vm_VmMetrics: {
            period: "hour" | "day";
            points: components["schemas"]["vm_VmMetricPoint"][];
        };
        vm_VmMetricPoint: {
            at: string;
            cpu_percent: number | null;
            memory_mb: number | null;
            net_in_bps: number | null;
            net_out_bps: number | null;
            disk_read_bps: number | null;
            disk_write_bps: number | null;
        };
    };
    responses: {
        app_AppCreated: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["app_AppDetail"];
            };
        };
        app_AppList: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["app_AppPage"];
            };
        };
        app_AppDetail: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["app_AppDetail"];
            };
        };
        app_AppConflict: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        app_AppQuotaExceeded: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        app_service_ServiceConflict: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        app_service_QuotaExceeded: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        auth_RateLimited: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        components_common_BadRequest: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        components_common_Unauthenticated: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        components_common_Forbidden: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        components_common_NotFound: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        database_DatabaseOperation: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["database_DatabaseOperationResponse"];
            };
        };
        database_Unprocessable: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        network_ConflictError: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        network_QuotaExceeded: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        network_GatewaySyncFailed: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        network_NoFreePort: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        network_UpstreamUnavailable: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        vm_VmCreateAccepted: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["vm_VmOperationAcceptedResponse"];
            };
        };
        vm_VmCreateUnprocessable: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"] & {
                    details?: components["schemas"]["vm_BelowMinSpecDetails"] | components["schemas"]["vm_QuotaExceededDetails"] | components["schemas"]["vm_PoolExhaustedDetails"];
                };
            };
        };
        vm_VmResizeUnprocessable: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"] & {
                    details?: components["schemas"]["vm_DiskShrinkDetails"] | components["schemas"]["vm_BelowMinSpecDetails"] | components["schemas"]["vm_QuotaExceededDetails"] | components["schemas"]["vm_PoolExhaustedDetails"];
                };
            };
        };
        vm_RateLimited: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
        vm_UpstreamUnavailable: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["components_common_ErrorResponse"];
            };
        };
    };
    parameters: {
        app_AppGrn: string;
        app_ConfirmName: string;
        app_IdempotencyKey: string;
        app_deployment_DeploymentId: string;
        app_deployment_ServiceIdFilter: string;
        app_deployment_EnvironmentIdFilter: string;
        app_deployment_DeploymentStatusFilter: components["schemas"]["app_deployment_DeploymentStatus"];
        app_environment_EnvironmentId: string;
        app_service_ServiceId: string;
        app_service_ConfirmServiceName: string;
        app_variable_VariableName: string;
        components_common_Cursor: string;
        components_common_Limit: number;
        database_DatabaseGrn: string;
        database_TeamId: string;
        database_BackupId: string;
        database_ConfirmName: string;
        database_IdempotencyKey: string;
        monitoring_NotificationId: string;
        network_VmGrn: string;
        network_PortId: string;
        network_DomainId: string;
        network_FirewallRuleId: string;
        operation_OperationId: string;
        team_TeamId: string;
        team_InvitationId: string;
        team_MemberId: string;
        vm_IdempotencyKey: string;
        vm_ConfirmName: string;
    };
    requestBodies: {
        app_CreateApp: {
            content: {
                "application/json": components["schemas"]["app_CreateAppRequest"];
            };
        };
        database_CreateDatabase: {
            content: {
                "application/json": components["schemas"]["database_CreateDatabaseRequest"];
            };
        };
        vm_CreateVm: {
            content: {
                "application/json": components["schemas"]["vm_CreateVmRequest"];
            };
        };
    };
    headers: never;
    pathItems: never;
}
export interface operations {
    listPersonalApps: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["app_AppList"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    createPersonalApp: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["app_IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: components["requestBodies"]["app_CreateApp"];
        responses: {
            201: components["responses"]["app_AppCreated"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            409: components["responses"]["app_AppConflict"];
            422: components["responses"]["app_AppQuotaExceeded"];
        };
    };
    listTeamApps: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["app_AppList"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    createTeamApp: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["app_IdempotencyKey"];
            };
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody: components["requestBodies"]["app_CreateApp"];
        responses: {
            201: components["responses"]["app_AppCreated"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: components["responses"]["app_AppConflict"];
            422: components["responses"]["app_AppQuotaExceeded"];
        };
    };
    getApp: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["app_AppDetail"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    deleteApp: {
        parameters: {
            query?: never;
            header: {
                "X-Confirm-Name": components["parameters"]["app_ConfirmName"];
                "Idempotency-Key"?: components["parameters"]["app_IdempotencyKey"];
            };
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_AppOperationResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    updateApp: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["app_UpdateAppRequest"];
            };
        };
        responses: {
            200: components["responses"]["app_AppDetail"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    extendApp: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["app_AppDetail"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    checkAppSubdomain: {
        parameters: {
            query: {
                name: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_SubdomainAvailability"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    getAppCell: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
                env_id: components["parameters"]["app_environment_EnvironmentId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_cell_CellDetail"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    updateAppCell: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
                env_id: components["parameters"]["app_environment_EnvironmentId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["app_cell_UpdateCellRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_cell_UpdateCellResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    createArchiveDeployment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
                env_id: components["parameters"]["app_environment_EnvironmentId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    file: string;
                };
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_deployment_DeploymentOperationResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    createConsoleDeployment: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["app_IdempotencyKey"];
            };
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
                env_id: components["parameters"]["app_environment_EnvironmentId"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["app_deployment_CreateConsoleDeploymentRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_deployment_DeploymentOperationResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    listAppDeployments: {
        parameters: {
            query?: {
                service_id?: components["parameters"]["app_deployment_ServiceIdFilter"];
                env_id?: components["parameters"]["app_deployment_EnvironmentIdFilter"];
                status?: components["parameters"]["app_deployment_DeploymentStatusFilter"];
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_deployment_DeploymentPage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    getAppDeployment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                deployment_id: components["parameters"]["app_deployment_DeploymentId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_deployment_DeploymentDetail"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    getAppDeploymentBuildLogs: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                deployment_id: components["parameters"]["app_deployment_DeploymentId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    listAppEnvironments: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_environment_EnvironmentPage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    getAppEnvironment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                env_id: components["parameters"]["app_environment_EnvironmentId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_environment_EnvironmentDetail"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    updateAppEnvironment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                env_id: components["parameters"]["app_environment_EnvironmentId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["app_environment_UpdateEnvironmentRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_environment_EnvironmentDetail"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    listAppServices: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_service_ServicePage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    createAppService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["app_service_CreateServiceRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_service_ServiceCreated"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: components["responses"]["app_service_ServiceConflict"];
            422: components["responses"]["app_service_QuotaExceeded"];
        };
    };
    getAppService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_service_ServiceDetail"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    deleteAppService: {
        parameters: {
            query?: never;
            header: {
                "X-Confirm-Name": components["parameters"]["app_service_ConfirmServiceName"];
            };
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_service_ServiceOperationResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    updateAppService: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["app_service_UpdateServiceRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_service_UpdateServiceResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: components["responses"]["app_service_ServiceConflict"];
        };
    };
    putCellVariable: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
                env_id: components["parameters"]["app_environment_EnvironmentId"];
                name: components["parameters"]["app_variable_VariableName"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["app_variable_PutVariableRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app_variable_PutVariableResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    deleteCellVariable: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                app_grn: components["parameters"]["app_AppGrn"];
                service_id: components["parameters"]["app_service_ServiceId"];
                env_id: components["parameters"]["app_environment_EnvironmentId"];
                name: components["parameters"]["app_variable_VariableName"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    listAdminAuditLogs: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
                event_type?: components["schemas"]["audit_AuditEventType"];
                actor?: string;
                target?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["audit_AuditLogPage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
        };
    };
    startDatagsmLogin: {
        parameters: {
            query?: {
                redirect?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            302: {
                headers: {
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            429: components["responses"]["auth_RateLimited"];
        };
    };
    handleDatagsmCallback: {
        parameters: {
            query: {
                code: string;
                state: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            302: {
                headers: {
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    exchangeLoginCode: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["auth_TokenExchangeRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    "Set-Cookie"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["auth_TokenExchangeResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            410: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            429: components["responses"]["auth_RateLimited"];
        };
    };
    refreshTokens: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie: {
                "__Host-refresh_token": string;
            };
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    "Set-Cookie"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: {
                "__Host-refresh_token"?: string;
            };
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    "Set-Cookie"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    listDatabases: {
        parameters: {
            query?: {
                owner?: string;
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["database_DatabaseSummaryPage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    createPersonalDatabase: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["database_IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: components["requestBodies"]["database_CreateDatabase"];
        responses: {
            202: components["responses"]["database_DatabaseOperation"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            422: components["responses"]["database_Unprocessable"];
        };
    };
    createTeamDatabase: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["database_IdempotencyKey"];
            };
            path: {
                team_id: components["parameters"]["database_TeamId"];
            };
            cookie?: never;
        };
        requestBody: components["requestBodies"]["database_CreateDatabase"];
        responses: {
            202: components["responses"]["database_DatabaseOperation"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            422: components["responses"]["database_Unprocessable"];
        };
    };
    getDatabase: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["database_DatabaseDetail"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    deleteDatabase: {
        parameters: {
            query?: never;
            header: {
                "X-Confirm-Name": components["parameters"]["database_ConfirmName"];
                "Idempotency-Key"?: components["parameters"]["database_IdempotencyKey"];
            };
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: components["responses"]["database_DatabaseOperation"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    renameDatabase: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["database_RenameDatabaseRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["database_RenameDatabaseResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    getDatabaseCredentials: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["database_DatabaseCredentials"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    rotateDatabasePassword: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["database_PasswordRotationResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    extendDatabase: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        expires_at: string;
                    };
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    listDatabaseBackups: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["database_Backup"][];
                    };
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    downloadDatabaseBackup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
                backup_id: components["parameters"]["database_BackupId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/gzip": string;
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    restoreDatabaseBackup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
                backup_id: components["parameters"]["database_BackupId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["database_RestoreBackupRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["database_RestoreOperationResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    restoreDeletedDatabase: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["database_IdempotencyKey"];
            };
            path: {
                database_grn: components["parameters"]["database_DatabaseGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["database_RestoreDeletedDatabaseRequest"];
            };
        };
        responses: {
            202: components["responses"]["database_DatabaseOperation"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    getHealth: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["monitoring_Health"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["monitoring_Health"];
                };
            };
        };
    };
    listNotifications: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["monitoring_NotificationList"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    markAllNotificationsRead: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    markNotificationRead: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                notification_id: components["parameters"]["monitoring_NotificationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    deleteNotification: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                notification_id: components["parameters"]["monitoring_NotificationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    getNotificationSettings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["monitoring_NotificationSettings"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    updateNotificationSettings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["monitoring_UpdateNotificationSettingsRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["monitoring_NotificationSettingItem"][];
                    };
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    listInfraNodes: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["monitoring_InfraNode"][];
                    };
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
        };
    };
    listAdminResources: {
        parameters: {
            query?: {
                type?: "vm" | "fn" | "db" | "app";
                node?: string;
                owner?: string;
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["monitoring_AdminResourcePage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
        };
    };
    listNodeVms: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                node: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["monitoring_NodeVm"][];
                    };
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    listPortForwards: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["network_PortForwardList"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    createPortForward: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["network_CreatePortForwardRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["network_CreatePortForwardResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: components["responses"]["network_ConflictError"];
            422: components["responses"]["network_QuotaExceeded"];
            502: components["responses"]["network_GatewaySyncFailed"];
            503: components["responses"]["network_NoFreePort"];
        };
    };
    deletePortForward: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
                port_id: components["parameters"]["network_PortId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            502: components["responses"]["network_GatewaySyncFailed"];
        };
    };
    restoreDefaultPortForwards: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["network_RestoreDefaultsResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: components["responses"]["network_ConflictError"];
            502: components["responses"]["network_GatewaySyncFailed"];
        };
    };
    listDomains: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["network_DomainList"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    createDomain: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["network_CreateDomainRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        id: string;
                        url: string;
                        sync_status: components["schemas"]["network_SyncStatus"];
                    };
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: components["responses"]["network_ConflictError"];
            422: components["responses"]["network_QuotaExceeded"];
            502: components["responses"]["network_GatewaySyncFailed"];
        };
    };
    deleteDomain: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
                domain_id: components["parameters"]["network_DomainId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            502: components["responses"]["network_GatewaySyncFailed"];
        };
    };
    updateDomain: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
                domain_id: components["parameters"]["network_DomainId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["network_UpdateDomainRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        id: string;
                        url: string;
                        internal_port: number;
                        sync_status: components["schemas"]["network_SyncStatus"];
                    };
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: components["responses"]["network_ConflictError"];
            502: components["responses"]["network_GatewaySyncFailed"];
        };
    };
    listFirewallRules: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["network_FirewallRulePage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
            503: components["responses"]["network_UpstreamUnavailable"];
        };
    };
    createFirewallRule: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["network_CreateFirewallRuleRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        id: string;
                    };
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            422: components["responses"]["network_QuotaExceeded"];
            503: components["responses"]["network_UpstreamUnavailable"];
        };
    };
    deleteFirewallRule: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
                fwrule_id: components["parameters"]["network_FirewallRuleId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            503: components["responses"]["network_UpstreamUnavailable"];
        };
    };
    getOperation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                operation_id: components["parameters"]["operation_OperationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["operation_Operation"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    streamOperationEvents: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                operation_id: components["parameters"]["operation_OperationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/event-stream": string;
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    getMyQuota: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["quota_MyQuota"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    listMyTeams: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_TeamSummaryPage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    createTeam: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["team_CreateTeamRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_CreateTeamResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    getTeam: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_TeamDetail"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    getTeamUsage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_TeamUsage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    resubmitTeam: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["team_ResubmitTeamRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_ResubmitTeamResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    removeTeamMember: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
                member_id: components["parameters"]["team_MemberId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    leaveTeam: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    changeTeamMemberRole: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
                member_id: components["parameters"]["team_MemberId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["team_TeamMemberRoleChangeRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_TeamMemberRoleChangeResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    transferTeamLeader: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["team_LeaderTransferRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_LeaderTransferResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    listAdminTeams: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
                status?: components["schemas"]["team_AdminTeamStatusFilter"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_AdminTeamPage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
        };
    };
    approveTeam: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_AdminTeamStatusResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    rejectTeam: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["team_RejectTeamRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_RejectedTeamResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    requestTeamDissolution: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_TeamDissolutionRequestResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    getTeamDissolutionPreview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_DissolutionPreviewResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    approveTeamDissolution: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_TeamDissolutionAcceptedResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    listInvitations: {
        parameters: {
            query?: {
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_InvitationPage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    inviteMember: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["team_InviteMemberRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_MessageResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    cancelInvitation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                team_id: components["parameters"]["team_TeamId"];
                invitation_id: components["parameters"]["team_InvitationId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    acceptInvitation: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["team_AcceptInvitationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["team_AcceptInvitationResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            410: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    startGithubConnection: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            302: {
                headers: {
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    handleUserGithubConnectionCallback: {
        parameters: {
            query: {
                code?: string;
                state: string;
                error?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            302: {
                headers: {
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    disconnectGithub: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["components_common_Unauthenticated"];
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    startDiscordConnection: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            302: {
                headers: {
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
    handleUserDiscordConnectionCallback: {
        parameters: {
            query: {
                code?: string;
                state: string;
                error?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            302: {
                headers: {
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    disconnectDiscord: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["components_common_Unauthenticated"];
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    listVms: {
        parameters: {
            query?: {
                owner?: string;
                cursor?: components["parameters"]["components_common_Cursor"];
                limit?: components["parameters"]["components_common_Limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_VmSummaryPage"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    createPersonalVm: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["vm_IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: components["requestBodies"]["vm_CreateVm"];
        responses: {
            202: components["responses"]["vm_VmCreateAccepted"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            422: components["responses"]["vm_VmCreateUnprocessable"];
            429: components["responses"]["vm_RateLimited"];
            503: components["responses"]["vm_UpstreamUnavailable"];
        };
    };
    createTeamVm: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: components["parameters"]["vm_IdempotencyKey"];
            };
            path: {
                team_id: components["parameters"]["team_TeamId"];
            };
            cookie?: never;
        };
        requestBody: components["requestBodies"]["vm_CreateVm"];
        responses: {
            202: components["responses"]["vm_VmCreateAccepted"];
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            422: components["responses"]["vm_VmCreateUnprocessable"];
            429: components["responses"]["vm_RateLimited"];
            503: components["responses"]["vm_UpstreamUnavailable"];
        };
    };
    getVm: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_VmDetail"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    deleteVm: {
        parameters: {
            query?: never;
            header: {
                "X-Confirm-Name": components["parameters"]["vm_ConfirmName"];
                "Idempotency-Key"?: components["parameters"]["vm_IdempotencyKey"];
            };
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_VmOperationAcceptedResponse"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            429: components["responses"]["vm_RateLimited"];
        };
    };
    updateVm: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["vm_UpdateVmRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_UpdateVmResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
        };
    };
    powerVm: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["vm_PowerVmRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_VmOperationAcceptedResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            429: components["responses"]["vm_RateLimited"];
        };
    };
    extendVm: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_ExtendVmResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"] & {
                        details?: components["schemas"]["vm_ExtensionNotYetAvailableDetails"];
                    };
                };
            };
        };
    };
    resizeVm: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["vm_ResizeVmRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_VmOperationAcceptedResponse"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            403: components["responses"]["components_common_Forbidden"];
            404: components["responses"]["components_common_NotFound"];
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["components_common_ErrorResponse"];
                };
            };
            422: components["responses"]["vm_VmResizeUnprocessable"];
            503: components["responses"]["vm_UpstreamUnavailable"];
        };
    };
    getVmCredentials: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_VmCredentials"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
        };
    };
    getVmMetrics: {
        parameters: {
            query?: {
                period?: "hour" | "day";
            };
            header?: never;
            path: {
                vm_grn: components["parameters"]["network_VmGrn"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["vm_VmMetrics"];
                };
            };
            400: components["responses"]["components_common_BadRequest"];
            401: components["responses"]["components_common_Unauthenticated"];
            404: components["responses"]["components_common_NotFound"];
            503: components["responses"]["network_UpstreamUnavailable"];
        };
    };
    listVmImages: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["vm_VmImage"][];
                    };
                };
            };
            401: components["responses"]["components_common_Unauthenticated"];
        };
    };
}
