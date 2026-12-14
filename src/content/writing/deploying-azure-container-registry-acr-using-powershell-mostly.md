---
title: "Deploying Azure Container Registry (ACR) Using PowerShell (Mostly)"
description: "What Azure Container Registry is and how to deploy one with PowerShell, step by step."
date: 2024-02-29
source: "Medium"
---
### Introduction

If you’ve heard of containers, then most likely you’ve also heard of container registries such as Docker Hub. If not, I will feel you in quickly. Docker Hub and all container registries for that matter are container image hubs where we can store our container images that we build, think of it as basically GitHub for container images. In Azure we have the Azure Container Registry (ACR), and this is a great option for anyone who is already using Azure for their container solutions. In this article we will walk through deploying an ACR instance using PowerShell, and then we will build a container image and publish it to our ACR instance, which is a very common business scenario with real world implication.

### Understanding ACR

Azure Container Registry is a managed registry service based on the open-source Docker Registry 2.0. Using ACR we can build, store, and run our artifacts a.k.a. container images.

### Why PowerShell?

PowerShell is a powerful scripting language designed for system administration and automation. Using PowerShell to deploy ACR can simplify the process, making it more efficient and less prone to human error. You will notice however that we will use Azure CLI for a few steps and that is because like every tool PowerShell has its limitations. When we are faced with limitations, we look to other tools to fill in the gaps.

### Prerequisites

- Azure subscription
- [Azure Cloud Shell Configured](https://learn.microsoft.com/en-us/azure/cloud-shell/get-started/classic?tabs=azurecli)
- Use PowerShell environment for Cloud Shell

### Step-by-Step Deployment

### Step 1: Creating a Resource Group

A resource group is a container that holds related resources for an Azure solution. We can create a resource group for our ACR deployment with the following command:

**Note**: Please substitute the resource group name and the location accordingly.

    New-AzResourceGroup -Name MyResourceGroup -Location "East US"

![](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/1.png)

Example command output

### Step 2: Deploying Azure Container Registry

Next, we will deploy an ACR instance within this resource group that we created in the previous step using the following command.

**Note**: Please customer the registry name as it needs to be globally unique across Azure.

    New-AzContainerRegistry -ResourceGroupName MyResourceGroup -Name MyACRRegistry -Sku Basic -Location "East US"

![](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/2.png)

Example command output

This command creates a Basic SKU ACR instance. Azure offers multiple SKUs (Stock Keeping Units) depending on your needs, including Basic, Standard, and Premium, each with different capabilities and storage limits. For example if we use Premium we get a network firewall for the service. Due to the nature of this being a non-production scenario, we will opt for the less expensive option so we can pinch pennies where possible.

### Step 3: Verifying the Deployment

After deploying ACR, we can list all the container registries in your subscription to verify the deployment. Assuming we have just the one then we will just see the one we previously created:

    Get-AzContainerRegistry

![](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/3.png)

Example command output

### Building and Publishing a Container Image to ACR

After deploying our ACR, the next step is to utilize it by building and publishing a container image. We’ll go through creating a simple Python application, containerizing it with Docker, and building and pushing the image to our Azure Container Registry using the following instructions.

#### Preparing the Python Application

1.  We will create a Python file by typingcode app.py in the cloud shell. This file will contain a simple Flask web server displaying "Hello World! This is running on host: some_hostname".

&nbsp;

    from flask import Flask
    import socket

    # Initialize flask app
    app = Flask(__name__)
    # Create default route for flask app
    @app.route('/')
    def hello_world():
        hostname = socket.gethostname()
        return f'Hello, World! This is running on host: {hostname}'
    if __name__ == '__main__':
        app.run()

![](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/4.png)

Example of cloud shell code editor

2\. Next, we will create a requirements file for installing flask by typing code requirements.txtit should look like below.

**Note**: If we desire a specific version we can specify in this file.

    flask

![](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/5.png)

Example of cloud shell code editor

This file will ensure that our Python library dependencies are installed appropriately during the container image build process that will come later in this article.

#### Creating a Dockerfile

Next, we will create a Dockerfile in the same directory as our Python application. This file instructs Docker on how to build our container image.

    # Use an official Python runtime as a parent image
    FROM python:3.8-slim
    # Set the working directory in the container
    WORKDIR /app
    # Copy the current directory contents into the container at /app
    COPY . /app
    # Install any needed packages specified in requirements.txt
    RUN pip install --trusted-host pypi.python.org -r requirements.txt
    # Make port 80 available to the world outside this container
    EXPOSE 80
    # Define environment variable
    ENV NAME World
    # Run app.py when the container launches
    CMD ["python", "app.py"]

![](/writing/deploying-azure-container-registry-acr-using-powershell-mostly/6.png)

Example of cloud shell code editor

#### Building and Pushing the Container Image to ACR

With the Dockerfile and application code ready, we will build the Docker image. We can do this by running the following command in the directory containing our application and Dockerfile:

Note: We are using the Azure CLI here as not all tasks can be accomplished with a single tool and in this case, PowerShell doesn’t have an equivalent build Cmdlet and the cloud shell doesn’t have the Docker service daemon, so we won’t be able to run docker build commands.

    az acr build --registry myacrregistry --image helloworld:latest --file ./Dockerfile .

Replace myacrregistry with your ACR login server name. You can find this in the Azure portal or by using theGet-AzContainerRegistrycommand.

#### Verifying the Image in ACR

To see our image in the Azure Container Registry, you can list the repositories.

    Get-AzContainerRegistryRepository -RegistryName MyACRRegistry

### Run the Image as a Test

Finally, we have created our ACR instance, setup our application, containerized it, built our container image and published it to our ACR. Now we are going to test run the image using ACR tasks using the following command.

    az acr run --registry myacrregistry --cmd '$Registry/sample/helloworld:latest' /dev/null

### Clean Up Resources

To avoid incurring unnecessary charges, remove the resources created during this guide:

    Remove-AzResourceGroup -Name MyResourceGroup

### Conclusion

Deploying Azure Container Registry using PowerShell can streamline our process for resource provisioning. Additionally, these steps could be part of our build process in our CI/CD pipeline. For example, if we had GitHub Actions configured, we would be able to include these PowerShell cmdlets as part of the build process.

### Next Steps

- Integrate ACR with Azure Kubernetes Service (AKS) for seamless container orchestration.
- Implement CI/CD pipelines that incorporate ACR for continuous integration and delivery of your containerized applications using solutions like GitHub Actions.
