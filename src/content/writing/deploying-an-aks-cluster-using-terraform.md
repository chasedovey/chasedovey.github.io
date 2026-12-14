---
title: "Deploying an AKS Cluster Using Terraform"
description: "Deploy an Azure Kubernetes Service cluster with Terraform, run Nginx on it, and expose it to the internet through a LoadBalancer service."
date: 2024-02-28
---
Running one container with Docker is simple. Running many containers across many machines, as microservice architectures do, needs an orchestrator, and Kubernetes became the standard one. Azure Kubernetes Service (AKS) is Azure's managed Kubernetes: Azure runs the control plane and you manage the workloads and node pools.

This walkthrough deploys an AKS cluster with Terraform, deploys Nginx from its public image, and exposes it to the internet as a proof of concept for deploying applications to AKS.

## Why Terraform

Terraform is a widely used Infrastructure as Code (IaC) tool. You declare the resources you want and Terraform works out the API calls to create them. It works across providers, which makes it useful for multi-cloud and hybrid environments.

## Terraform configuration

This is the whole `main.tf`. It was written against version 3.x of the `azurerm` provider (3.93 as of early 2024).

```hcl
provider "azurerm" {
  features {}
}

resource "azurerm_resource_group" "aks_rg" {
  name     = "myAKSResourceGroup"
  location = "East US"
}

resource "azurerm_kubernetes_cluster" "aks_cluster" {
  name                = "myAKSCluster"
  location            = azurerm_resource_group.aks_rg.location
  resource_group_name = azurerm_resource_group.aks_rg.name
  dns_prefix          = "myakscluster"

  default_node_pool {
    name       = "default"
    node_count = 3
    vm_size    = "Standard_DS2_v2"
  }

  identity {
    type = "SystemAssigned"
  }

  tags = {
    Environment = "Development"
  }
}

output "client_certificate" {
  value     = azurerm_kubernetes_cluster.aks_cluster.kube_config[0].client_certificate
  sensitive = true
}

output "kube_config" {
  value     = azurerm_kubernetes_cluster.aks_cluster.kube_config_raw
  sensitive = true
}
```

Block by block:

- **`provider "azurerm"`** declares the Azure provider. The empty `features {}` block is required.
- **`azurerm_resource_group`** creates a resource group to hold the cluster, so everything shares one lifecycle.
- **`azurerm_kubernetes_cluster`** defines the cluster. `dns_prefix` forms part of the API server's hostname. `default_node_pool` sets the node count and VM size. `identity` gives the cluster a system-assigned managed identity for managing its Azure resources. This is a minimal cluster. The [provider documentation](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/kubernetes_cluster) lists the full set of arguments.
- **The `output` blocks** expose the client certificate and the raw kubeconfig. Both values are credentials, and Terraform refuses to output them unless the outputs are marked `sensitive = true`. Read one with `terraform output -raw kube_config`.

## Deploy the cluster

You can deploy from your own machine or from Azure Cloud Shell. The commands are the same.

- **Local machine:** install Terraform, `kubectl` and the Azure CLI, then sign in with `az login`.
- **Cloud Shell:** open it from the Azure portal. Terraform, `kubectl` and the Azure CLI are preinstalled and already authenticated.

The screenshots below are from Cloud Shell.

1. In the directory containing `main.tf`, initialize Terraform. This downloads the `azurerm` provider.

   ```bash
   terraform init
   ```

   ![Cloud Shell output of terraform init reporting hashicorp/azurerm v3.93.0 and "Terraform has been successfully initialized"](/writing/deploying-an-aks-cluster-using-terraform/1.png)

2. Apply the configuration. Terraform prints the plan (2 resources to add) and waits for you to type `yes`. The cluster takes several minutes to create.

   ```bash
   terraform apply
   ```

   ![Cloud Shell output of terraform apply showing the plan with 2 resources to add, the confirmation prompt answered yes, and the resource group and cluster being created](/writing/deploying-an-aks-cluster-using-terraform/2.png)

3. Configure `kubectl` to connect to the new cluster. This merges the cluster's credentials into `~/.kube/config`.

   ```bash
   az aks get-credentials --resource-group myAKSResourceGroup --name myAKSCluster
   ```

## Deploy Nginx

### Create the deployment

Create a file named `nginx-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  replicas: 2
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
      - name: nginx
        image: nginx:latest
        ports:
        - containerPort: 80
```

Apply it:

```bash
kubectl apply -f nginx-deployment.yaml
```

![Cloud Shell output of kubectl apply reporting deployment.apps/nginx-deployment created](/writing/deploying-an-aks-cluster-using-terraform/3.png)

This creates a deployment named `nginx-deployment` that keeps two Nginx pods running, so the service survives the loss of one pod.

### Expose it publicly

To reach Nginx from the internet, put a `LoadBalancer` service in front of the pods. Create a file named `nginx-service.yaml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 80
    protocol: TCP
  selector:
    app: nginx
```

Apply it:

```bash
kubectl apply -f nginx-service.yaml
```

![Cloud Shell output of kubectl apply reporting service/nginx-service created](/writing/deploying-an-aks-cluster-using-terraform/4.png)

The service selects pods labeled `app: nginx`. AKS responds to the `LoadBalancer` type by configuring an Azure load balancer with a public IP, which can take a few minutes.

### Access Nginx

Get the service's external IP address:

```bash
kubectl get service nginx-service
```

![Cloud Shell output of kubectl get service nginx-service showing type LoadBalancer with an external IP and port 80](/writing/deploying-an-aks-cluster-using-terraform/5.png)

The `EXTERNAL-IP` column shows `<pending>` until the load balancer is ready. Once it shows an address, open `http://<EXTERNAL-IP>` in a browser.

![Browser showing the default "Welcome to nginx!" page](/writing/deploying-an-aks-cluster-using-terraform/6.png)

## Clean up

Delete everything Terraform created. It prints what will be destroyed and waits for `yes`.

```bash
terraform destroy
```

![Cloud Shell output of terraform destroy showing a plan with 2 resources to destroy, the confirmation prompt answered yes, and the cluster being destroyed](/writing/deploying-an-aks-cluster-using-terraform/7.png)

## Next steps

The same steps work for other applications, and popular software usually has a public container image already.

- Build an application to serve from the Nginx deployment.
- Deploy a database container and connect a frontend to it.
- Explore the other `azurerm_kubernetes_cluster` arguments in the provider documentation.
