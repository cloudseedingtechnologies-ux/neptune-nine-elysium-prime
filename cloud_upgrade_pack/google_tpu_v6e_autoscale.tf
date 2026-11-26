# ==============================================================================
# GOOGLE CLOUD TPU v6e (TRILLIUM) AUTOSCALING GKE & VERTEX AI INFRASTRUCTURE
# ==============================================================================
# Contributed by the Constellation Engineering Crew (Anthony Duling & Co.)
# Enables cost-efficient, high-throughput TPU v6e multi-slice pods with Spot nodes.
# ==============================================================================

terraform {
  required_version = ">= 1.5.0"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.30.0"
    }
  }
}

variable "project_id" {
  description = "Google Cloud Project ID"
  type        = string
  default     = "elysium-constellation-forge"
}

variable "region" {
  description = "Google Cloud region hosting TPU v6e Trillium capacity"
  type        = string
  default     = "us-central1"
}

variable "zone" {
  description = "Google Cloud zone with TPU v6e Trillium accelerator slices"
  type        = string
  default     = "us-central1-a"
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# 1. GKE Standard Cluster configured for TPU v6e Trillium Workload Identity
resource "google_container_cluster" "tpu_trillium_cluster" {
  name     = "constellation-tpu-v6e-cluster"
  location = var.zone

  remove_default_node_pool = true
  initial_node_count       = 1

  network    = "default"
  subnetwork = "default"

  workload_identity_config {
    workload_pool = "${var.project_id}.svc.id.goog"
  }

  release_channel {
    channel = "RAPID"
  }

  addons_config {
    gcs_fuse_csi_driver_config {
      enabled = true
    }
  }
}

# 2. TPU v6e (Trillium) Node Pool with Spot Autoscaling and 70% Cost Reduction
resource "google_container_node_pool" "tpu_v6e_nodepool" {
  name               = "tpu-v6e-trillium-pool"
  location           = var.zone
  cluster            = google_container_cluster.tpu_trillium_cluster.name
  initial_node_count = 2

  autoscaling {
    min_node_count = 0
    max_node_count = 8
  }

  node_config {
    machine_type = "ct6e-standard-4t"
    spot         = true

    oauth_scopes = [
      "https://www.googleapis.com/auth/cloud-platform"
    ]

    labels = {
      "cloud.google.com/gke-tpu-accelerator" = "tpu-v6e-slice"
      "cloud.google.com/gke-tpu-topology"    = "2x2"
      "environment"                          = "constellation-open-source"
    }

    taint {
      key    = "google.com/tpu"
      value  = "present"
      effect = "NO_SCHEDULE"
    }
  }
}

# 3. Cloud Artifact Registry for JAX/Pallas Precompiled Trillium Kernels
resource "google_artifact_registry_repository" "tpu_images" {
  location      = var.region
  repository_id = "constellation-trillium-kernels"
  description   = "Precompiled JAX/Pallas StableHLO kernels for TPU v6e Trillium"
  format        = "DOCKER"
}

output "cluster_name" {
  value       = google_container_cluster.tpu_trillium_cluster.name
  description = "GKE TPU Trillium Cluster Name"
}

output "cluster_endpoint" {
  value       = google_container_cluster.tpu_trillium_cluster.endpoint
  description = "GKE TPU Cluster API Endpoint"
}

output "artifact_registry_url" {
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.tpu_images.repository_id}"
  description = "Container image registry path"
}

