---
title: "Deploying an AKS Cluster Using Terraform"
description: "How to deploy an Azure Kubernetes Service cluster with Terraform, from configuration to a running cluster."
date: 2024-02-28
source: "Medium"
---
### Introduction

In the realm of modern application development, a deep understanding of public cloud infrastructure is advantageous, particularly for cloud-native hosting solutions such as containers. These days most applications are deployed via container solutions, and this is known as containerization. The shift towards containerizing applications illuminated the limitations of relying solely on Docker and like container hosting solutions due to a lack of orchestration capabilities, especially with more complex multi-container deployments that are seen with microservice architectures. These limitations paved the way for Kubernetes as an orchestration solution for managing complex multi-container deployments. Atop Kubernetes, public cloud platforms such as Azure created services that are essentially managed versions of Kubernetes such as the Azure Kubernetes Service (AKS). AKS simplifies the deployment and management of Kubernetes. Now, the big question is: How we can take part in implementing these solutions? I aim to answer that question within this article where we will be deploying an AKS cluster using Terraform, which shows the efficacy of using Infrastructure as Code (IaC) when deploying AKS and following our AKS cluster deployment we will deploy Nginx using the publicly available container image. Then finally, we will expose it to the public internet as a proof of concept for how we might deploy applications to AKS.

### Why Terraform?

Terraform is a very popular IaC tool for making declarative deployment to various providers such as Azure. Additionally, it is usable across provider platforms, which makes it a useful tool for managing multi-cloud/hybrid-cloud environments. We will be using it to deploy our AKS cluster into Azure.

### Terraform Configuration for AKS

Below we see ourmain.tf for deploying our cluster to Azure while creating a resource group just in case you didn’t have one.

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
      value = azurerm_kubernetes_cluster.aks_cluster.kube_config.0.client_certificate
    }

    output "kube_config" {
      value = azurerm_kubernetes_cluster.aks_cluster.kube_config_raw
    }

I am going to breakdown this terraform code block by block in the following sections.

### Azure Provider Setup

The first part of our terraform code is designed to declare the Azure provider in our Terraform configuration to establish the foundation for provisioning resources.

    provider "azurerm" {
      features {}
    }

### Creating a Resource Group

This next part of our terraform code is a resource block that defines a resource group which will be used to organize the resources associated with the AKS cluster as they will share a common lifecycle.

    resource "azurerm_resource_group" "aks_rg" {
      name     = "myAKSResourceGroup"
      location = "East US"
    }

### AKS Cluster Configuration

With the provider and resource group blocks configured, our next step is to define our AKS cluster resource block. This includes specifying the node size, the number of nodes, and other settings that are required for deployment. Keep in mind this example resource block is not fully inclusive of all settings for AKS clusters, please refer to the provider documentation for a comprehensive configuration.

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

This block defines a basic AKS cluster within the specified resource group, setting the stage for the deployment of containerized applications.

### Getting Started

We can deploy our IaC from our local machines and the instructions will slightly differ depending on the OS of the local machine, I will provide general steps for deploying from a local machine and then provide steps for deploying from the Azure Cloud Shell. Prior to proceeding with the deployment please ensure you have the pre-requisites for either deployment option.

### Deploying from Your Local Machine

### Pre-requisites:

- Terraform Installed
- Kubectl Installed
- Azure CLI Installed and Configured using az login

1.  Initialize Terraform: Prepare your configuration for deployment.

&nbsp;

    terraform init

![](/writing/deploying-an-aks-cluster-using-terraform/1.png)

Example of command and output

1.  Apply Configuration: Deploy your AKS cluster.

&nbsp;

    terraform apply

![](/writing/deploying-an-aks-cluster-using-terraform/2.png)

Example of command output

1.  Access Your Cluster: Once deployed, configure kubectl to connect to your new AKS cluster.

&nbsp;

    az aks get-credentials --resource-group myAKSResourceGroup --name myAKSCluster

### Using Azure Cloud Shell

Azure Cloud Shell provides a pre-configured environment to run Terraform, eliminating the need for local setup.

1.  Launch Cloud Shell: Access it through the Azure portal.
2.  Deploy: Use the same terraform init and terraform apply commands to deploy your AKS cluster.

![](/writing/deploying-an-aks-cluster-using-terraform/1.png)

Example of command and output

![](/writing/deploying-an-aks-cluster-using-terraform/2.png)

Example of command output

1.  Access Your Cluster: Once deployed, configure kubectl to connect to your new AKS cluster.

&nbsp;

    az aks get-credentials --resource-group myAKSResourceGroup --name myAKSCluster

### Deploying Nginx to AKS

After setting up your AKS cluster, the next step is to deploy an application. Nginx is often used for this purpose due to its simplicity and effectiveness as a web server.

1.  Deploy Nginx:

First, create a deployment in Kubernetes for Nginx. This can be done using the kubectl command to apply a simple deployment configuration.

- Create a file named nginx-deployment.yaml with the following content:

&nbsp;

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

- Deploy Nginx using kubectl:

&nbsp;

    kubectl apply -f nginx-deployment.yaml

![](/writing/deploying-an-aks-cluster-using-terraform/3.png)

Example of command and output

This command creates a deployment named nginx-deployment with 2 replicas, ensuring high availability of your application.

1.  Expose Nginx Publicly:

To make your Nginx server accessible from the internet, you need to expose it as a service in Kubernetes. This can be achieved by creating a LoadBalancer service.

- Create a file named nginx-service.yaml with the following content:

&nbsp;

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

- Apply the service configuration:

&nbsp;

    kubectl apply -f nginx-service.yaml

![](/writing/deploying-an-aks-cluster-using-terraform/4.png)

Example of command and output

This command creates a service named nginx-service that exposes your Nginx deployment to the internet through a LoadBalancer. It might take a few minutes for the LoadBalancer to provision an external IP.

1.  Access Nginx:

Once the LoadBalancer is provisioned, you can retrieve the external IP address of your Nginx service using the following command:

    kubectl get service nginx-service

![](/writing/deploying-an-aks-cluster-using-terraform/5.png)

Example of command and output

Look for the EXTERNAL-IP column in the command output. You can now access the Nginx server using this IP address in a web browser. Below is what you can expect to see.

![](/writing/deploying-an-aks-cluster-using-terraform/6.png)

Example of what you should see from the browser when browsing to the public IP for the load balancer service.

### Clean Up Resources

1.  Clean Up Resources: Delete the resources deployed by Terraform

&nbsp;

    terraform destroy

![](/writing/deploying-an-aks-cluster-using-terraform/7.png)

Example of command output

### Conclusion

Deploying an AKS cluster with Terraform shows that we can use IaC to simplify the deployment and management of our managed Kubernetes cluster and deploying an application, such as Nginx, and exposing it publicly on AKS, demonstrates the practical application of Kubernetes in managing and scaling web applications. We could easily use the same steps for the deployment of various other types of applcations and I challenge you to do so. It is very likely that container images might already exist if it is a popular technology.

### Next Steps

- Build an application to serve on the nginx deployment
- Deploy a database container solution and attempt to connect the frontend and backend
- Explore the Terraform resource provider configuration options for AKS
