    node {
        timeout(60) {
            try {
                String appPath = "YondrOne.UI"
                String HOME = "/tmp"
                String ApplicationName = "yondr-ui"
                String workSpace = "/var/lib/jenkins/workspace/${env.JOB_NAME}"
                String buildPath = "${workSpace}"
                String envPath = "${workSpace}/.env"
                String uaturl = "https://uat.yondrverse.com:3000/ "
                String uatapiurl = "https://uat-api.yondrverse.com:444/api"
                String isnative = "false"
                String tostPos = "top-right"
		     	String tosAuto = "4000"
                        
                stage('Checkout from Bitbucket') {
                    checkout scm
                }
    
                stage('Build') {
                    docker.image("node:latest").inside {
                        withEnv(['HOME=/tmp']) {
                            withCredentials([string(credentialsId: 'pod-client-id', variable: 'podclient'), string(credentialsId: 'pod-ten', variable: 'podten')]) {
                            sh "sed -i \"s|#{VITE_AZURE_CLIENT_ID}|$podclient|\" ${envPath}"
                            sh "sed -i \"s|#{VITE_AZURE_TENENT_ID}|$podten|\" ${envPath}"
                            sh "sed -i \"s|#{VITE_AZURE_REDIRECT}|$uaturl|\" ${envPath}"
                            sh "sed -i \"s|#{VITE_API_URL}|$uatapiurl|\" ${envPath}"
                            sh "sed -i \"s|#{VITE_NATIVE_LOGIN}|$isnative|\" ${envPath}"
                            sh "sed -i \"s|#{VITE_TOAST_POSITION}|$tostPos|\"  ${envPath}"
						    sh "sed -i \"s|#{VITE_TOAST_AUTOCLOSE}|$tosAuto|\"  ${envPath}"
						    
                            sh "cd ${workSpace} && npm install --force && npm run build"
                            sh "mkdir -p binaries"
                            sh "ls -la ${buildPath}"
                            sh "cd ${workSpace} && tar -cvvf ${workSpace}/binaries/${ApplicationName}.tar  dist"
                            sh "ls -la ${workSpace}/binaries"
                        }
                    }
                }  
                }  
                stage("Archive artifacts") {
                    archiveArtifacts artifacts: 'binaries/**', fingerprint: true
                }
            } catch (e) {
                // If there was an exception thrown, the build failed
                currentBuild.result = "FAILED"
            }
            finally {
            // Success or failure, always send notifications
        
            def bs = currentBuild.result ?: 'SUCCESSFUL'       
        } 
        }
    } 